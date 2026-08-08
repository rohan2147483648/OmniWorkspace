import React from 'react';
import { Activity } from 'lucide-react';

export interface Log {
  id: string;
  eventType: string; // email_received, task_created, reply_generated, event_scheduled
  description: string;
  status: string; // success, failed
  details?: any;
  createdAt: string;
}

interface LogViewerProps {
  logs: Log[];
}

export const LogViewer: React.FC<LogViewerProps> = ({ logs }) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'email_received':
        return <span className="h-2 w-2 rounded-full bg-blue-400 shadow-lg shadow-blue-500" />;
      case 'task_created':
        return <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-500" />;
      case 'reply_generated':
        return <span className="h-2 w-2 rounded-full bg-violet-400 shadow-lg shadow-violet-500" />;
      case 'event_scheduled':
        return <span className="h-2 w-2 rounded-full bg-amber-400 shadow-lg shadow-amber-500" />;
      default:
        return <span className="h-2 w-2 rounded-full bg-slate-400" />;
    }
  };

  const formatEventType = (type: string) => {
    return type.toUpperCase().replace('_', ' ');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md bg-opacity-70 flex flex-col h-[400px]">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
        <Activity className="h-5 w-5 text-indigo-400" />
        <span>System Automation Logs</span>
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse ml-2" />
      </h2>

      <div className="overflow-y-auto flex-1 pr-1 space-y-2.5">
        {logs.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            No system executions recorded yet.
          </div>
        ) : (
          logs.map(log => (
            <div 
              key={log.id} 
              className="p-3 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center justify-between gap-4 hover:border-slate-800 transition-all duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                {getEventIcon(log.eventType)}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 bg-slate-800 text-slate-300 rounded">
                      {formatEventType(log.eventType)}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-white truncate max-w-[280px] md:max-w-[480px]">
                    {log.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                {log.status === 'success' ? (
                  <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    Success
                  </span>
                ) : (
                  <span className="text-[10px] text-rose-400 font-semibold bg-rose-500/10 px-2 py-0.5 rounded-full">
                    Failed
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
