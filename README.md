# OmniWorkspace

OmniWorkspace is a productivity automation system that streamlines email communication, schedules tasks, and eliminates repetitive day-to-day work by combining LLMs, event-driven workflows, and the Model Context Protocol (MCP).

## Architecture Overview

```mermaid
graph TD
    subgraph Frontend (React + Vite + Tailwind CSS)
        UI[Dashboard / Logs / Tasks / Settings]
    end
    
    subgraph Backend (Node.js + Express)
        API[Express REST API]
        Agent[LLM Agent / Orchestrator]
        MCPServer[MCP Server - @modelcontextprotocol/sdk]
        GoogleService[Google API Service - Gmail/Calendar]
    end

    subgraph Database
        DB[(PostgreSQL + Prisma)]
    end

    UI --> API
    API --> DB
    API --> Agent
    Agent --> MCPServer
    MCPServer --> GoogleService
    GoogleService --> DB
```

1. **Model Context Protocol (MCP)**: Implements standard tool interfaces (`list_emails`, `draft_reply`, `schedule_event`, `create_task`) used by the agentic orchestrator.
2. **LLM Orchestration**: Parses raw email text, identifies actionable items, plans schedules, and invokes MCP tools.
3. **Database Logging**: Persists tasks, parsed emails, draft histories, and real-time execution logs for dashboard rendering.

---

## Directory Structure

* `/backend` - Express API, MCP server, Prisma schemas, integration test suite.
* `/frontend` - Vite-based React client, Tailwind CSS, dashboard layouts.

---

## Getting Started

### Prerequisites
* Node.js (v18+)
* PostgreSQL database (Optional - falls back to internal mock sandbox DB if no database URL is provided).

### Installation & Configuration
1. Clone the repository and navigate to root directory.
2. Configure `.env` in `/backend` using `/backend/.env.example`:
```env
PORT=3001
DATABASE_URL="postgresql://username:password@localhost:5432/oneworkspace"
GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID"
GOOGLE_CLIENT_SECRET="YOUR_GOOGLE_CLIENT_SECRET"
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

3. Run migrations and generate Prisma client (inside `/backend`):
```bash
npx prisma db push
npx prisma generate
```

### Running the Application

To run both services concurrently:

#### Start the Backend (from `/backend`):
```bash
npm run dev
```

#### Start the Frontend (from `/frontend`):
```bash
npm run dev
```

### Testing the Automation Workflow
Run the backend test suite:
```bash
npm test
```
This executes automated tests covering MCP tool calls, Google API event simulation, and database persistence logs.
