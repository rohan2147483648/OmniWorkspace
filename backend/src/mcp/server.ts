import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { googleService } from '../services/google.js';
import { getDb } from '../services/db.js';

export class OneWorkspaceMcpServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'one-workspace-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  // Exposed helper for getting tools list
  async getToolsList() {
    return [
      {
        name: 'list_emails',
        description: 'Fetch recent unread emails from Gmail / sandbox inbox.',
        inputSchema: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'The unique user ID' }
          },
          required: ['userId']
        }
      },
      {
        name: 'draft_reply',
        description: 'Draft a contextual reply to a Gmail email thread.',
        inputSchema: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'The unique user ID' },
            threadId: { type: 'string', description: 'The email thread ID to reply to' },
            replyText: { type: 'string', description: 'The body text of the reply draft' }
          },
          required: ['userId', 'threadId', 'replyText']
        }
      },
      {
        name: 'schedule_event',
        description: 'Schedule an event on Google Calendar.',
        inputSchema: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'The unique user ID' },
            summary: { type: 'string', description: 'The event title / summary' },
            description: { type: 'string', description: 'Optional detailed description' },
            startTime: { type: 'string', description: 'ISO 8601 string for event start' },
            endTime: { type: 'string', description: 'ISO 8601 string for event end' }
          },
          required: ['userId', 'summary', 'startTime', 'endTime']
        }
      },
      {
        name: 'create_task',
        description: 'Create a productivity task in the workspace database.',
        inputSchema: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'The unique user ID' },
            title: { type: 'string', description: 'The title of the task' },
            description: { type: 'string', description: 'Detailed action items' },
            dueDate: { type: 'string', description: 'Optional ISO date string for due date' }
          },
          required: ['userId', 'title']
        }
      }
    ];
  }

  // Expose tool execution directly for test/agent usage without internal requestHandler map access
  async executeTool(name: string, args: any): Promise<any> {
    const db = getDb();
    switch (name) {
      case 'list_emails': {
        const userId = args?.userId as string;
        const emails = await googleService.listEmails(userId);
        return {
          content: [{ type: 'text', text: JSON.stringify(emails) }]
        };
      }

      case 'draft_reply': {
        const userId = args?.userId as string;
        const threadId = args?.threadId as string;
        const replyText = args?.replyText as string;

        const res = await googleService.draftReply(userId, threadId, replyText);

        await db.logs.create({
          data: {
            userId,
            eventType: 'reply_generated',
            description: `Drafted reply to thread ${threadId}`,
            status: 'success',
            details: { replyText }
          }
        });

        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, result: res }) }]
        };
      }

      case 'schedule_event': {
        const userId = args?.userId as string;
        const summary = args?.summary as string;
        const description = args?.description as string || '';
        const startTime = args?.startTime as string;
        const endTime = args?.endTime as string;

        const res = await googleService.scheduleCalendarEvent(userId, {
          summary,
          description,
          startTime,
          endTime
        });

        await db.logs.create({
          data: {
            userId,
            eventType: 'event_scheduled',
            description: `Scheduled event: ${summary}`,
            status: 'success',
            details: { startTime, endTime }
          }
        });

        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, result: res }) }]
        };
      }

      case 'create_task': {
        const userId = args?.userId as string;
        const title = args?.title as string;
        const description = args?.description as string || '';
        const dueDateStr = args?.dueDate as string;

        const task = await db.tasks.create({
          data: {
            userId,
            title,
            description,
            status: 'pending',
            dueDate: dueDateStr ? new Date(dueDateStr) : null
          }
        });

        await db.logs.create({
          data: {
            userId,
            eventType: 'task_created',
            description: `Created task: ${title}`,
            status: 'success',
            details: { taskId: task.id }
          }
        });

        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, task }) }]
        };
      }

      default:
        throw new Error(`Tool not found: ${name}`);
    }
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: await this.getToolsList()
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      try {
        return await this.executeTool(name, args);
      } catch (err: any) {
        console.error(`Error executing tool ${name}:`, err);
        return {
          isError: true,
          content: [{ type: 'text', text: err.message || 'Unknown error occurred' }]
        };
      }
    });
  }

  async connect(transport: any) {
    await this.server.connect(transport);
  }
}

export const mcpServer = new OneWorkspaceMcpServer();
