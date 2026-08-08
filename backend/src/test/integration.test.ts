import { describe, it, expect, beforeAll } from 'vitest';
import { mcpServer } from '../mcp/server.js';
import { agentService } from '../services/agent.js';
import { getDb } from '../services/db.js';

describe('OmniWorkspace - Backend Integration & MCP Tests', () => {
  const userId = 'default-user-id';
  const db = getDb();

  beforeAll(() => {
    process.env.DATABASE_URL = ''; // Ensure we run on sandbox mock db
  });

  it('should successfully fetch tools from the MCP server', async () => {
    const tools = await mcpServer.getToolsList();
    expect(tools.length).toBeGreaterThanOrEqual(4);
    
    const toolNames = tools.map((t: any) => t.name);
    expect(toolNames).toContain('list_emails');
    expect(toolNames).toContain('draft_reply');
    expect(toolNames).toContain('schedule_event');
    expect(toolNames).toContain('create_task');
  });

  it('should create tasks and log actions using the create_task MCP tool', async () => {
    const title = 'Submit quarterly projections';
    const description = 'Prepare spreadsheets and slide deck.';

    const response = await mcpServer.executeTool('create_task', {
      userId,
      title,
      description
    });

    const parsed = JSON.parse(response.content[0].text);
    expect(parsed.success).toBe(true);
    expect(parsed.task).toBeDefined();
    expect(parsed.task.title).toBe(title);

    // Verify task is now in database
    const tasks = await db.tasks.findMany();
    const createdTask = tasks.find(t => t.title === title);
    expect(createdTask).toBeDefined();
    expect(createdTask?.description).toBe(description);

    // Verify system logs the action
    const logs = await db.logs.findMany();
    const taskLog = logs.find(l => l.eventType === 'task_created' && l.description.includes(title));
    expect(taskLog).toBeDefined();
    expect(taskLog?.status).toBe('success');
  });

  it('should schedule calendar events using the schedule_event MCP tool', async () => {
    const summary = 'Product Launch Review Call';
    const startTime = new Date().toISOString();
    const endTime = new Date(Date.now() + 3600000).toISOString();

    const response = await mcpServer.executeTool('schedule_event', {
      userId,
      summary,
      startTime,
      endTime
    });

    const parsed = JSON.parse(response.content[0].text);
    expect(parsed.success).toBe(true);

    // Verify event scheduled log is written
    const logs = await db.logs.findMany();
    const eventLog = logs.find(l => l.eventType === 'event_scheduled' && l.description.includes(summary));
    expect(eventLog).toBeDefined();
    expect(eventLog?.status).toBe('success');
  });

  it('should process incoming emails through LLM Agent, auto-draft replies, and create related items', async () => {
    const testEmail = {
      id: 'test-email-999',
      threadId: 'test-thread-999',
      subject: 'Review database migrations urgently',
      sender: 'lead-dev@company.com',
      body: 'Please review the schema upgrades and confirm if we need to schedule a meeting to sync.'
    };

    const result = await agentService.processEmail(userId, testEmail);
    expect(result.processed).toBe(true);
    expect(result.actions.length).toBeGreaterThan(0);

    // Verify created task from email
    const tasks = await db.tasks.findMany();
    const taskFromEmail = tasks.find(t => t.title.includes('Review database migrations urgently'));
    expect(taskFromEmail).toBeDefined();

    // Verify replies are drafted in DB
    const emails = await db.emails.findMany();
    const loggedEmail = emails.find(e => e.messageId === testEmail.id);
    expect(loggedEmail).toBeDefined();
    expect(loggedEmail?.status).toBe('replied');
    expect(loggedEmail?.replyDraft).toBeDefined();
  });
});
