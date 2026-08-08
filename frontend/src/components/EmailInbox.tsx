import React, { useState } from 'react';
import { Mail, CornerUpLeft, CheckCircle2 } from 'lucide-react';

export interface Email {
  id: string;
  sender: string;
  subject: string;
  body: string;
  status: string; // unread, processed, replied, ignored
  replyDraft?: string;
  createdAt: string;
}

interface EmailInboxProps {
  emails: Email[];
  onApproveDraft: (id: string) => void;
}

export const EmailInbox: React.FC<EmailInboxProps> = ({ emails, onApproveDraft }) => {
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md bg-opacity-70 flex flex-col h-[500px]">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
        <span>Email Automations</span>
        <span className="text-xs bg-slate-850 px-2.5 py-0.5 rounded-full text-violet-400 border border-violet-500/25">
          {emails.length} Logged
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
        {/* Left Side: Inbox List */}
        <div className="overflow-y-auto space-y-2 pr-1 border-r border-slate-800/55">
          {emails.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No parsed emails yet. Click "Scan Inbox" to poll.
            </div>
          ) : (
            emails.map(email => (
              <div 
                key={email.id}
                onClick={() => setSelectedEmail(email)}
                className={`p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                  selectedEmail?.id === email.id 
                    ? 'border-violet-500 bg-violet-955/10' 
                    : 'border-slate-850 bg-slate-950/20 hover:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-300 truncate max-w-[140px]">{email.sender}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    email.status === 'replied' 
                      ? 'bg-emerald-500/10 text-emerald-400' 
                      : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {email.status}
                  </span>
                </div>
                <h4 className="text-xs font-medium text-white truncate mb-1">{email.subject}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-1">{email.body}</p>
              </div>
            ))
          )}
        </div>

        {/* Right Side: Detail & Draft Panel */}
        <div className="flex flex-col justify-between h-full min-h-0 bg-slate-950/25 rounded-xl p-4 border border-slate-800/40">
          {selectedEmail ? (
            <div className="flex flex-col h-full justify-between overflow-y-auto">
              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">FROM</span>
                  <span className="text-xs text-white font-medium">{selectedEmail.sender}</span>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 block">SUBJECT</span>
                  <span className="text-xs text-indigo-300 font-semibold">{selectedEmail.subject}</span>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-850 text-xs text-slate-350 leading-relaxed max-h-[120px] overflow-y-auto">
                  {selectedEmail.body}
                </div>

                {selectedEmail.replyDraft && (
                  <div className="space-y-1 pt-2">
                    <span className="text-[10px] font-semibold text-violet-400 flex items-center gap-1">
                      <CornerUpLeft className="h-3 w-3" />
                      AUTO-GENERATED DRAFT REPLY
                    </span>
                    <div className="p-3 bg-violet-950/10 rounded-lg border border-violet-500/20 text-xs text-slate-300 italic leading-relaxed">
                      {selectedEmail.replyDraft}
                    </div>
                  </div>
                )}
              </div>

              {selectedEmail.status !== 'replied' && selectedEmail.replyDraft && (
                <div className="pt-4">
                  <button 
                    onClick={() => {
                      onApproveDraft(selectedEmail.id);
                      setSelectedEmail(prev => prev ? { ...prev, status: 'replied' } : null);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold py-2.5 px-4 rounded-lg shadow-lg shadow-indigo-500/20 transition-all duration-200"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve & Send Draft
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center p-4">
              <Mail className="h-8 w-8 mb-2 text-slate-700" />
              <p className="text-xs">Select an email to view full conversation and LLM draft replies.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
