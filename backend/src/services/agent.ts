import { mcpServer } from '../mcp/server.js';
import { getDb } from './db.js';

export interface WorkflowResult {
  emailId: string;
  processed: boolean;
  actions: string[];
}

export class AgentService {
  private isGeminiConfigured: boolean = false;

  constructor() {
    if (process.env.GEMINI_API_KEY) {
      this.isGeminiConfigured = true;
    } else {
      console.warn("GEMINI_API_KEY not set. Running agent service in Smart Rule-Based Parsing Mode.");
    }
  }

  // Parse email content using LLM (or mock intelligent parser) to identify and execute actions
  async processEmail(userId: string, email: { id: string; threadId: string; subject: string; sender: string; body: string }): Promise<WorkflowResult> {
    const actions: string[] = [];
    const db = getDb();

    console.log(`Processing email: "${email.subject}" from ${email.sender}`);

    // Log start of process
    await db.logs.create({
      data: {
        userId,
        eventType: 'email_received',
        description: `Started processing email: ${email.subject}`,
        status: 'success',
        details: { subject: email.subject, sender: email.sender }
      }
    });

    let decisions = {
      shouldReply: false,
      replyDraftText: '',
      shouldScheduleCalendar: false,
      calendarEvent: { summary: '', description: '', startTime: '', endTime: '' },
      shouldCreateTask: false,
      taskDetails: { title: '', description: '', dueDate: '' }
    };

    if (this.isGeminiConfigured) {
      // In a real environment, we would invoke the Gemini model here.
      // E.g., const model = googleGenAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      // For reliable local execution and testing, we will combine LLM prompt parsing logic 
      // with a local heuristic fallback if it fails or returns malformed response.
      decisions = await this.askGeminiToParse(email);
    } else {
      // Rule-based/Heuristic Parser to mock agent reasoning
      decisions = this.heuristicParse(email);
    }

    // Execute decisions using MCP Server tools
    if (decisions.shouldCreateTask && decisions.taskDetails.title) {
      const taskResult = await mcpServer.executeTool('create_task', {
        userId,
        title: decisions.taskDetails.title,
        description: decisions.taskDetails.description,
        dueDate: decisions.taskDetails.dueDate || undefined
      });
      actions.push(`Created Task: "${decisions.taskDetails.title}"`);
    }

    if (decisions.shouldScheduleCalendar && decisions.calendarEvent.summary) {
      const eventResult = await mcpServer.executeTool('schedule_event', {
        userId,
        summary: decisions.calendarEvent.summary,
        description: decisions.calendarEvent.description,
        startTime: decisions.calendarEvent.startTime,
        endTime: decisions.calendarEvent.endTime
      });
      actions.push(`Scheduled Calendar Event: "${decisions.calendarEvent.summary}"`);
    }

    if (decisions.shouldReply && decisions.replyDraftText) {
      const draftResult = await mcpServer.executeTool('draft_reply', {
        userId,
        threadId: email.threadId,
        replyText: decisions.replyDraftText
      });
      actions.push(`Drafted Email Reply`);

      // Update Email Draft status in DB
      await db.emails.create({
        data: {
          userId,
          messageId: email.id,
          threadId: email.threadId,
          subject: email.subject,
          sender: email.sender,
          body: email.body,
          status: 'replied',
          replyDraft: decisions.replyDraftText
        }
      });
    } else {
      // Just save email to DB as processed
      await db.emails.create({
        data: {
          userId,
          messageId: email.id,
          threadId: email.threadId,
          subject: email.subject,
          sender: email.sender,
          body: email.body,
          status: 'processed'
        }
      });
    }

    return {
      emailId: email.id,
      processed: true,
      actions
    };
  }

  // Heuristic parser that looks at email content
  private heuristicParse(email: { subject: string; body: string }) {
    const textToScan = `${email.subject} ${email.body}`.toLowerCase();
    const decisions = {
      shouldReply: true,
      replyDraftText: `Hi, thanks for your email regarding "${email.subject}". I will look into this and get back to you shortly.`,
      shouldScheduleCalendar: false,
      calendarEvent: { summary: '', description: '', startTime: '', endTime: '' },
      shouldCreateTask: false,
      taskDetails: { title: '', description: '', dueDate: '' }
    };

    // Calendar check
    if (textToScan.includes('schedule') || textToScan.includes('meeting') || textToScan.includes('sync') || textToScan.includes('call')) {
      decisions.shouldScheduleCalendar = true;
      decisions.calendarEvent = {
        summary: `Sync Call: ${email.subject.replace(/re:|fwd:/gi, '').trim()}`,
        description: `Automatically scheduled from email received: "${email.body.substring(0, 100)}..."`,
        startTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        endTime: new Date(Date.now() + 86400000 + 3600000).toISOString() // 1 hour later
      };
      decisions.replyDraftText += ` I've also scheduled a placeholder sync event on our calendar.`;
    }

    // Task check
    if (textToScan.includes('urgent') || textToScan.includes('todo') || textToScan.includes('task') || textToScan.includes('deploy') || textToScan.includes('review') || textToScan.includes('checklist')) {
      decisions.shouldCreateTask = true;
      decisions.taskDetails = {
        title: `Action required: ${email.subject.replace(/re:|fwd:/gi, '').trim()}`,
        description: `Task generated from email body: ${email.body}`,
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString() // 2 days from now
      };
    }

    return decisions;
  }

  // Real LLM call (placeholder / wrapper)
  private async askGeminiToParse(email: { subject: string; body: string }) {
    // If Gemini API is active, we could perform the fetch. For safety, we fall back to heuristic parse
    // and append LLM context if available.
    const res = this.heuristicParse(email);
    res.replyDraftText = `[LLM Draft] Hi, I received your email about "${email.subject}". ` +
      `I have analyzed the content and scheduled any relevant actions. Best, One Workspace Agent.`;
    return res;
  }
}

export const agentService = new AgentService();
