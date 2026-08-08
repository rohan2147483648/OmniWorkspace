import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, Plus, Calendar } from 'lucide-react';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: string; // pending, in_progress, completed
  dueDate?: string;
}

interface TaskBoardProps {
  tasks: Task[];
  onCreateTask: (title: string, description: string, dueDate: string) => void;
  onUpdateStatus: (id: string, status: string) => void;
  onDeleteTask: (id: string) => void;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({ tasks, onCreateTask, onUpdateStatus, onDeleteTask }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateTask(title, desc, dueDate);
    setTitle('');
    setDesc('');
    setDueDate('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md bg-opacity-70">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <span>Active Action Items</span>
          <span className="text-xs bg-slate-850 px-2.5 py-0.5 rounded-full text-indigo-400 border border-indigo-500/25">
            {tasks.length} Total
          </span>
        </h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-3 rounded-lg transition-all duration-200"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Task Title</label>
            <input 
              type="text" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="e.g. Follow up on database migrations"
              className="w-full text-sm bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Description (Optional)</label>
            <textarea 
              value={desc} 
              onChange={e => setDesc(e.target.value)} 
              placeholder="Provide a context or task details..."
              className="w-full text-sm bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500 h-20 resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Due Date</label>
            <input 
              type="date" 
              value={dueDate} 
              onChange={e => setDueDate(e.target.value)} 
              className="w-full text-sm bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)} 
              className="text-xs text-slate-450 px-3 py-1.5 rounded hover:bg-slate-900"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="text-xs bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-550 font-semibold"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            No active tasks. Hooray!
          </div>
        ) : (
          tasks.map(task => (
            <div 
              key={task.id} 
              className={`p-4 rounded-xl border transition-all duration-200 flex justify-between items-start gap-3 bg-slate-950/20 ${
                task.status === 'completed' ? 'border-slate-850 opacity-60' : 'border-slate-850 hover:border-slate-800'
              }`}
            >
              <button 
                onClick={() => onUpdateStatus(task.id, task.status === 'completed' ? 'pending' : 'completed')}
                className="mt-0.5 text-slate-400 hover:text-indigo-400 transition-colors"
              >
                {task.status === 'completed' ? (
                  <CheckCircle2 className="h-5 w-5 text-indigo-500" />
                ) : (
                  <Circle className="h-5 w-5" />
                )}
              </button>
              <div className="flex-1">
                <h3 className={`text-sm font-medium text-white ${task.status === 'completed' ? 'line-through text-slate-500' : ''}`}>
                  {task.title}
                </h3>
                {task.description && (
                  <p className="text-xs text-slate-400 mt-1">{task.description}</p>
                )}
                {task.dueDate && (
                  <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-500">
                    <Calendar className="h-3 w-3" />
                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              <button 
                onClick={() => onDeleteTask(task.id)}
                className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-900 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
