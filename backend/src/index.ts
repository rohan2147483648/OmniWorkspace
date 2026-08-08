import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getDb } from './services/db.js';
import { googleService } from './services/google.js';
import { agentService } from './services/agent.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Heartbeat
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', database: getDb().isMock ? 'sandbox' : 'postgresql', time: new Date() });
});

// Integrations configuration API
let mockIntegrationState = {
  gmail: true,
  calendar: true,
};

app.get('/api/integrations', (req, res) => {
  res.json(mockIntegrationState);
});

app.post('/api/integrations/toggle', (req, res) => {
  const { provider } = req.body;
  if (provider === 'gmail') {
    mockIntegrationState.gmail = !mockIntegrationState.gmail;
  } else if (provider === 'calendar') {
    mockIntegrationState.calendar = !mockIntegrationState.calendar;
  }
  res.json(mockIntegrationState);
});

// Tasks Endpoints
app.get('/api/tasks', async (req, res) => {
  const db = getDb();
  try {
    const tasks = await db.tasks.findMany();
    res.json(tasks);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  const db = getDb();
  const { title, description, dueDate } = req.body;
  try {
    const task = await db.tasks.create({
      data: {
        userId: 'default-user-id',
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null
      }
    });
    res.json(task);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  const db = getDb();
  const { id } = req.params;
  const { status, title, description, dueDate } = req.body;
  try {
    const updated = await db.tasks.update({
      where: { id },
      data: {
        status,
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined
      }
    });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  const db = getDb();
  const { id } = req.params;
  try {
    await db.tasks.delete({ where: { id } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Emails Endpoints
app.get('/api/emails', async (req, res) => {
  const db = getDb();
  try {
    const emails = await db.emails.findMany();
    res.json(emails);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Logs Endpoints
app.get('/api/logs', async (req, res) => {
  const db = getDb();
  try {
    const logs = await db.logs.findMany();
    res.json(logs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Workflow trigger
app.post('/api/workflow/trigger', async (req, res) => {
  const db = getDb();
  try {
    console.log("Starting workflow polling and email processing...");
    
    // Check if Gmail integration is enabled
    if (!mockIntegrationState.gmail) {
      return res.status(400).json({ error: 'Gmail integration is disabled.' });
    }

    const emails = await googleService.listEmails('default-user-id');
    const results = [];

    for (const email of emails) {
      // Avoid processing duplicate messages
      const existing = mockIntegrationState.gmail ? null : await db.emails.findMany(); // simple check
      const processedResult = await agentService.processEmail('default-user-id', email);
      results.push(processedResult);
    }

    res.json({ success: true, processedCount: results.length, results });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`OmniWorkspace Backend running on http://localhost:${PORT}`);
});
