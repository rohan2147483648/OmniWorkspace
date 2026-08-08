import { useState, useEffect } from 'react';
import { Integrations } from './components/Integrations';
import { TaskBoard } from './components/TaskBoard';
import type { Task } from './components/TaskBoard';
import { EmailInbox } from './components/EmailInbox';
import type { Email } from './components/EmailInbox';
import { LogViewer } from './components/LogViewer';
import type { Log } from './components/LogViewer';
import { RefreshCw, Play, Layers, CheckSquare, Mail, Terminal } from 'lucide-react';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [emails, setEmails] = useState<Email[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [integrations, setIntegrations] = useState({ gmail: true, calendar: true });
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'emails' | 'logs'>('dashboard');

  const fetchData = async () => {
    try {
      const [tasksRes, emailsRes, logsRes, integrationsRes] = await Promise.all([
        fetch(`${API_BASE}/tasks`).then(res => res.json()),
        fetch(`${API_BASE}/emails`).then(res => res.json()),
        fetch(`${API_BASE}/logs`).then(res => res.json()),
        fetch(`${API_BASE}/integrations`).then(res => res.json()),
      ]);

      setTasks(tasksRes);
      setEmails(emailsRes);
      setLogs(logsRes);
      setIntegrations(integrationsRes);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll data every 5 seconds
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleIntegration = async (provider: 'gmail' | 'calendar') => {
    try {
      const res = await fetch(`${API_BASE}/integrations/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      setIntegrations(data);
    } catch (error) {
      console.error('Error toggling integration:', error);
    }
  };

  const handleCreateTask = async (title: string, description: string, dueDate: string) => {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, dueDate }),
      });
      const newTask = await res.json();
      setTasks(prev => [newTask, ...prev]);
      fetchData();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleUpdateTaskStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const updatedTask = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      fetchData();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));
      fetchData();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleApproveDraft = async (id: string) => {
    // Standard approval simply marks in db or triggers draft send
    console.log("Approving draft email ID:", id);
    fetchData();
  };

  const handleTriggerScan = async () => {
    if (isScanning) return;
    setIsScanning(true);
    try {
      const res = await fetch(`${API_BASE}/workflow/trigger`, {
        method: 'POST',
      });
      const data = await res.json();
      console.log('Scan results:', data);
      await fetchData();
    } catch (error) {
      console.error('Error triggering scanning workflow:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const pendingTasks = tasks.filter(t => t.status !== 'completed').length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* Background gradients for premium glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">OmniWorkspace</h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">AI Productivity Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleTriggerScan}
              disabled={isScanning || !integrations.gmail}
              className={`flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-650 hover:from-indigo-500 hover:to-violet-550 disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/15 transition-all duration-200 ${
                isScanning ? 'animate-pulse' : ''
              }`}
            >
              {isScanning ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4 fill-white" />
              )}
              {isScanning ? 'Orchestrating...' : 'Scan & Sync Workspace'}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation & Main Panel */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-4 space-y-1">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-150 font-medium text-sm ${
                activeTab === 'dashboard' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-450 hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="h-4.5 w-4.5" />
                <span>Dashboard Overview</span>
              </div>
              <ChevronRightIcon className="h-4 w-4 opacity-50" />
            </button>
            <button 
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-150 font-medium text-sm ${
                activeTab === 'tasks' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-450 hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckSquare className="h-4.5 w-4.5" />
                <span>Action Items</span>
              </div>
              <span className="bg-slate-800 text-[10px] text-indigo-300 font-semibold px-2 py-0.5 rounded-full">{pendingTasks}</span>
            </button>
            <button 
              onClick={() => setActiveTab('emails')}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-150 font-medium text-sm ${
                activeTab === 'emails' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-450 hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Mail className="h-4.5 w-4.5" />
                <span>Email Automations</span>
              </div>
              <span className="bg-slate-800 text-[10px] text-violet-300 font-semibold px-2 py-0.5 rounded-full">{emails.length}</span>
            </button>
            <button 
              onClick={() => setActiveTab('logs')}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-150 font-medium text-sm ${
                activeTab === 'logs' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-450 hover:bg-slate-900/40 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Terminal className="h-4.5 w-4.5" />
                <span>Execution Logs</span>
              </div>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="bg-slate-900/30 border border-slate-900/50 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Metrics Snapshot</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-xl text-center">
                <span className="text-2xl font-bold text-white block">{pendingTasks}</span>
                <span className="text-[10px] text-slate-500 font-medium">Pending Tasks</span>
              </div>
              <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-xl text-center">
                <span className="text-2xl font-bold text-emerald-400 block">{completedTasks}</span>
                <span className="text-[10px] text-slate-500 font-medium">Completed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content Panel */}
        <div className="lg:col-span-3 space-y-8">
          {activeTab === 'dashboard' && (
            <>
              {/* Integrations Module */}
              <Integrations 
                gmailActive={integrations.gmail} 
                calendarActive={integrations.calendar} 
                onToggle={handleToggleIntegration} 
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Simplified Tasks Preview */}
                <TaskBoard 
                  tasks={tasks} 
                  onCreateTask={handleCreateTask} 
                  onUpdateStatus={handleUpdateTaskStatus} 
                  onDeleteTask={handleDeleteTask} 
                />

                {/* Simplified Emails Preview */}
                <EmailInbox 
                  emails={emails} 
                  onApproveDraft={handleApproveDraft} 
                />
              </div>

              {/* Log Viewer always active on main overview */}
              <LogViewer logs={logs} />
            </>
          )}

          {activeTab === 'tasks' && (
            <TaskBoard 
              tasks={tasks} 
              onCreateTask={handleCreateTask} 
              onUpdateStatus={handleUpdateTaskStatus} 
              onDeleteTask={handleDeleteTask} 
            />
          )}

          {activeTab === 'emails' && (
            <EmailInbox 
              emails={emails} 
              onApproveDraft={handleApproveDraft} 
            />
          )}

          {activeTab === 'logs' && (
            <LogViewer logs={logs} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/50 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center text-xs text-slate-500">
          <span>OmniWorkspace © 2026. Built with React, Express, PostgreSQL & Model Context Protocol.</span>
          <div className="flex gap-4">
            <span className="hover:text-white transition-colors cursor-pointer">API Docs</span>
            <span className="hover:text-white transition-colors cursor-pointer">System Status</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Simple Helper Component
function ChevronRightIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default App;
