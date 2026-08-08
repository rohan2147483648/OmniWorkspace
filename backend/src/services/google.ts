import { google } from 'googleapis';

export interface CalendarEventInput {
  summary: string;
  description?: string;
  startTime: string;
  endTime: string;
}

export interface EmailMessage {
  id: string;
  threadId: string;
  subject: string;
  sender: string;
  body: string;
}

export class GoogleService {
  private isConfigured: boolean = false;
  private oauth2Client: any = null;

  constructor() {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/auth/callback';

    if (clientId && clientSecret) {
      this.oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
      this.isConfigured = true;
    } else {
      console.warn("Google API Client ID/Secret not fully configured. Running Google Service in Sandbox/Mock Mode.");
    }
  }

  // Set tokens dynamically
  setCredentials(accessToken: string, refreshToken?: string) {
    if (this.isConfigured && this.oauth2Client) {
      this.oauth2Client.setCredentials({
        access_token: accessToken,
        refresh_token: refreshToken
      });
    }
  }

  // Fetch recent emails (Gmail)
  async listEmails(userId: string): Promise<EmailMessage[]> {
    if (!this.isConfigured) {
      // Sandbox mode mock emails
      return [
        {
          id: 'mock-msg-' + Math.random().toString(36).substring(2, 7),
          threadId: 'mock-thread-1',
          subject: 'Team meeting agenda update',
          sender: 'manager-sarah@company.com',
          body: 'Hello team, I would like to set up a quick meeting tomorrow at 10 AM PST to check in on our milestone targets. Please RSVP and confirm if you can make it.',
        },
        {
          id: 'mock-msg-' + Math.random().toString(36).substring(2, 7),
          threadId: 'mock-thread-2',
          subject: 'URGENT: Review deployment guide',
          sender: 'devops-lead@oneworkspace.ai',
          body: 'Hey, please draft a quick checklist for the upcoming prod release. We need to deploy the DB migration steps by tonight.',
        }
      ];
    }

    try {
      const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
      const response = await gmail.users.messages.list({
        userId: 'me',
        maxResults: 5,
        q: 'is:unread'
      });

      const messages = response.data.messages || [];
      const emailDetails: EmailMessage[] = [];

      for (const msg of messages) {
        if (msg.id) {
          const detail = await gmail.users.messages.get({ userId: 'me', id: msg.id });
          const headers = detail.data.payload?.headers || [];
          const subject = headers.find(h => h.name?.toLowerCase() === 'subject')?.value || '(No Subject)';
          const sender = headers.find(h => h.name?.toLowerCase() === 'from')?.value || 'Unknown';
          let body = detail.data.snippet || '';

          emailDetails.push({
            id: msg.id,
            threadId: msg.threadId || msg.id,
            subject,
            sender,
            body
          });
        }
      }

      return emailDetails;
    } catch (error) {
      console.error("Failed to list Google Gmail emails", error);
      throw error;
    }
  }

  // Draft reply to email
  async draftReply(userId: string, threadId: string, replyText: string): Promise<any> {
    if (!this.isConfigured) {
      return { success: true, draftId: 'mock-draft-' + Math.random().toString(36).substring(2, 7) };
    }

    try {
      const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });
      // Create raw email body standard base64url encoded
      const raw = Buffer.from(
        `Content-Type: text/plain; charset="UTF-8"\n` +
        `MIME-Version: 1.0\n` +
        `Subject: Re: Draft Reply\n\n` +
        `${replyText}`
      ).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

      const response = await gmail.users.drafts.create({
        userId: 'me',
        requestBody: {
          message: {
            threadId,
            raw
          }
        }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to create Gmail reply draft", error);
      throw error;
    }
  }

  // Schedule a calendar event
  async scheduleCalendarEvent(userId: string, input: CalendarEventInput): Promise<any> {
    if (!this.isConfigured) {
      return {
        success: true,
        eventId: 'mock-event-' + Math.random().toString(36).substring(2, 7),
        htmlLink: 'https://calendar.google.com/mock-event'
      };
    }

    try {
      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: {
          summary: input.summary,
          description: input.description,
          start: {
            dateTime: input.startTime,
            timeZone: 'UTC'
          },
          end: {
            dateTime: input.endTime,
            timeZone: 'UTC'
          }
        }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to schedule Google Calendar event", error);
      throw error;
    }
  }
}

export const googleService = new GoogleService();
