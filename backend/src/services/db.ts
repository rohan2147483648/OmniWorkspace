import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | null = null;
let useMockDb = false;

// Initialize Prisma Client
try {
  if (process.env.DATABASE_URL) {
    prisma = new PrismaClient();
  } else {
    console.warn("DATABASE_URL is not set. Falling back to Mock Database.");
    useMockDb = true;
  }
} catch (e) {
  console.error("Failed to initialize Prisma client. Falling back to Mock Database.", e);
  useMockDb = true;
}

// In-memory fallback database structure
interface MockDatabase {
  users: any[];
  tasks: any[];
  emails: any[];
  logs: any[];
}

const mockDb: MockDatabase = {
  users: [
    {
      id: 'default-user-id',
      email: 'user@oneworkspace.ai',
      name: 'Workspace Owner',
      googleAccessToken: 'mock-access-token',
      googleRefreshToken: 'mock-refresh-token',
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  ],
  tasks: [
    {
      id: 'task-1',
      userId: 'default-user-id',
      title: 'Review Project Timeline',
      description: 'Go over the One Work Space development timeline and align team objectives.',
      status: 'in_progress',
      dueDate: new Date(Date.now() + 86400000 * 2),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'task-2',
      userId: 'default-user-id',
      title: 'Setup Gmail API Integrations',
      description: 'Register console application and authorize read/write permissions.',
      status: 'pending',
      dueDate: new Date(Date.now() + 86400000 * 5),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  ],
  emails: [
    {
      id: 'email-1',
      userId: 'default-user-id',
      messageId: 'msg-abc12345',
      threadId: 'thread-xyz987',
      subject: 'Urgent: Schedule project sync call',
      sender: 'client-partner@agency.com',
      body: 'Hi, we need to schedule a project sync call next Monday at 2 PM EST to discuss the frontend revisions. Let me know if that works.',
      status: 'processed',
      replyDraft: 'Hi, thank you for reaching out. Yes, Monday at 2 PM EST works for our team. I have scheduled it on our calendar.',
      createdAt: new Date(Date.now() - 3600000),
    }
  ],
  logs: [
    {
      id: 'log-1',
      userId: 'default-user-id',
      eventType: 'email_received',
      description: 'Parsed incoming email from client-partner@agency.com',
      status: 'success',
      details: { subject: 'Urgent: Schedule project sync call' },
      createdAt: new Date(Date.now() - 3600000),
    },
    {
      id: 'log-2',
      userId: 'default-user-id',
      eventType: 'event_scheduled',
      description: 'Scheduled Calendar Event: Project Sync Call',
      status: 'success',
      details: { start: 'Monday 2:00 PM EST' },
      createdAt: new Date(Date.now() - 3550000),
    }
  ]
};

export const getDb = () => {
  return {
    isMock: useMockDb || !prisma,
    users: {
      findUnique: async ({ where }: { where: { id?: string; email?: string } }) => {
        if (!useMockDb && prisma) {
          try { return await prisma.user.findUnique({ where }); } catch (e) { useMockDb = true; }
        }
        return mockDb.users.find(u => (where.id && u.id === where.id) || (where.email && u.email === where.email)) || null;
      },
      upsert: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.user.upsert(args); } catch (e) { useMockDb = true; }
        }
        const existing = mockDb.users.find(u => u.email === args.where.email);
        if (existing) {
          Object.assign(existing, args.update, { updatedAt: new Date() });
          return existing;
        }
        const newUser = { id: Math.random().toString(), ...args.create, createdAt: new Date(), updatedAt: new Date() };
        mockDb.users.push(newUser);
        return newUser;
      },
      findFirst: async () => {
        if (!useMockDb && prisma) {
          try { return await prisma.user.findFirst(); } catch (e) { useMockDb = true; }
        }
        return mockDb.users[0] || null;
      }
    },
    tasks: {
      findMany: async (args?: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.task.findMany(args); } catch (e) { useMockDb = true; }
        }
        return [...mockDb.tasks].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      },
      create: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.task.create(args); } catch (e) { useMockDb = true; }
        }
        const newTask = {
          id: 'task-' + Math.random().toString(36).substr(2, 9),
          ...args.data,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        mockDb.tasks.push(newTask);
        return newTask;
      },
      update: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.task.update(args); } catch (e) { useMockDb = true; }
        }
        const task = mockDb.tasks.find(t => t.id === args.where.id);
        if (task) {
          Object.assign(task, args.data, { updatedAt: new Date() });
        }
        return task;
      },
      delete: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.task.delete(args); } catch (e) { useMockDb = true; }
        }
        const index = mockDb.tasks.findIndex(t => t.id === args.where.id);
        if (index !== -1) {
          const deleted = mockDb.tasks.splice(index, 1)[0];
          return deleted;
        }
        return null;
      }
    },
    emails: {
      findMany: async (args?: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.email.findMany(args); } catch (e) { useMockDb = true; }
        }
        return [...mockDb.emails].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      },
      create: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.email.create(args); } catch (e) { useMockDb = true; }
        }
        const newEmail = {
          id: 'email-' + Math.random().toString(36).substr(2, 9),
          ...args.data,
          createdAt: new Date()
        };
        mockDb.emails.push(newEmail);
        return newEmail;
      },
      update: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.email.update(args); } catch (e) { useMockDb = true; }
        }
        const email = mockDb.emails.find(e => e.id === args.where.id);
        if (email) {
          Object.assign(email, args.data);
        }
        return email;
      }
    },
    logs: {
      findMany: async (args?: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.automationLog.findMany(args); } catch (e) { useMockDb = true; }
        }
        return [...mockDb.logs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      },
      create: async (args: any) => {
        if (!useMockDb && prisma) {
          try { return await prisma.automationLog.create(args); } catch (e) { useMockDb = true; }
        }
        const newLog = {
          id: 'log-' + Math.random().toString(36).substr(2, 9),
          ...args.data,
          createdAt: new Date()
        };
        mockDb.logs.push(newLog);
        return newLog;
      }
    }
  };
};
