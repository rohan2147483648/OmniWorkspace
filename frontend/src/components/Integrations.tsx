import React from 'react';
import { Mail, Calendar } from 'lucide-react';

interface IntegrationsProps {
  gmailActive: boolean;
  calendarActive: boolean;
  onToggle: (provider: 'gmail' | 'calendar') => void;
}

export const Integrations: React.FC<IntegrationsProps> = ({ gmailActive, calendarActive, onToggle }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md bg-opacity-70">
      <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <span>Connect Workspace Tools</span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Gmail Card */}
        <div className={`p-5 rounded-xl border transition-all duration-300 ${
          gmailActive 
            ? 'border-indigo-500/30 bg-indigo-950/10' 
            : 'border-slate-800 bg-slate-950/20'
        }`}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Mail className="h-6 w-6" />
            </div>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
              gmailActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${gmailActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
              {gmailActive ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <h3 className="text-lg font-medium text-white mb-1">Google Gmail API</h3>
          <p className="text-sm text-slate-400 mb-4">
            Polls inbox, extracts tasks using LLM, and auto-drafts replies.
          </p>
          <button 
            onClick={() => onToggle('gmail')}
            className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
              gmailActive 
                ? 'bg-slate-800 hover:bg-slate-700 text-white' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
            }`}
          >
            {gmailActive ? 'Disconnect' : 'Connect Account'}
          </button>
        </div>

        {/* Google Calendar Card */}
        <div className={`p-5 rounded-xl border transition-all duration-300 ${
          calendarActive 
            ? 'border-violet-500/30 bg-violet-950/10' 
            : 'border-slate-800 bg-slate-950/20'
        }`}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-violet-500/10 rounded-lg text-violet-400">
              <Calendar className="h-6 w-6" />
            </div>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
              calendarActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${calendarActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
              {calendarActive ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <h3 className="text-lg font-medium text-white mb-1">Google Calendar API</h3>
          <p className="text-sm text-slate-400 mb-4">
            Synchronizes workflow tasks and auto-schedules meeting invites.
          </p>
          <button 
            onClick={() => onToggle('calendar')}
            className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
              calendarActive 
                ? 'bg-slate-800 hover:bg-slate-700 text-white' 
                : 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/25'
            }`}
          >
            {calendarActive ? 'Disconnect' : 'Connect Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
