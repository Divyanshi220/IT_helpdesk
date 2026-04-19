import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  getTicketById, updateTicketStatus, addTicketNote 
} from '../utils/mockApi';
import { 
  ArrowLeft, CheckCircle, Clock, Activity, 
  Send, User, MessageSquare, Sparkles
} from 'lucide-react';

const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const data = await getTicketById(id);
        setTicket(data);
      } catch (err) {
         setError('Ticket not found or backend unavailable.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      const updated = await updateTicketStatus(id, newStatus);
      setTicket({ ...ticket, status: updated.status });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setIsSubmitting(true);
    try {
      const updated = await addTicketNote(id, noteText);
      setTicket(updated);
      setNoteText('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'High': return 'bg-error/20 text-error border-error/30';
      case 'Medium': return 'bg-warning/20 text-warning border-warning/30';
      default: return 'bg-success/20 text-success border-success/30';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Resolved': return 'bg-success/20 text-success border-success/30';
      case 'In Progress': return 'bg-warning/20 text-warning border-warning/30';
      default: return 'bg-primary/20 text-primary border-primary/30';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Activity className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="max-w-4xl mx-auto p-6 py-12 text-center animate-fadeIn">
         <div className="glass-panel p-12 inline-block">
            <h2 className="text-2xl font-bold text-error mb-4">{error}</h2>
            <button className="btn bg-bg-darker hover:bg-glass-bg border border-glass-border" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
         </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 py-12 animate-fadeIn grid grid-cols-1 md:grid-cols-[1fr_350px] gap-8">
      
      {/* Left Column: Thread & Details */}
      <div className="flex flex-col gap-6">
        {/* Navigation & Header */}
        <div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-text-muted hover:text-primary transition mb-4"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          
          <div className="flex justify-between items-start">
             <h1 className="text-3xl font-bold">{ticket.title}</h1>
             <div className="font-mono text-text-muted text-lg">{ticket.id}</div>
          </div>
        </div>

        {/* User Original Request */}
        <div className="glass-panel p-6">
           <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                 <User size={20} />
              </div>
              <div>
                 <div className="font-medium">{ticket.email}</div>
                 <div className="text-xs text-text-muted">{new Date(ticket.createdAt).toLocaleString()}</div>
              </div>
           </div>
           
           <div className="bg-bg-darker/50 border border-glass-border rounded-lg p-5">
              <p className="whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
              
              {ticket.system && (
                 <div className="mt-4 pt-4 border-t border-glass-border flex gap-2 text-sm text-text-muted">
                    <strong>System Affected:</strong> {ticket.system}
                 </div>
              )}
           </div>
        </div>

        {/* Agent Activity Thread */}
        <h3 className="text-xl font-bold mt-4 flex items-center gap-2">
           <MessageSquare size={20} className="text-secondary" /> Activity Thread
        </h3>
        
        {(!ticket.notes || ticket.notes.length === 0) ? (
           <div className="text-center p-8 border border-dashed border-glass-border rounded-lg text-text-muted italic">
             No responses yet. Be the first to help!
           </div>
        ) : (
           <div className="flex flex-col gap-4">
              {ticket.notes.map((note, idx) => {
                 const isAi = note.sender === 'Helpdesk AI';
                 return (
                 <div key={idx} className={`glass-panel p-5 border-l-4 ${isAi ? 'border-l-primary bg-primary/5' : 'border-l-secondary'}`}>
                    <div className="flex items-center gap-3 mb-3">
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center ml-[-12px] bg-bg-dark border border-glass-border ${isAi ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-secondary'}`}>
                          {isAi ? <Sparkles size={14} /> : <User size={14} />}
                       </div>
                       <div>
                          <div className={`font-medium text-sm ${isAi ? 'text-primary' : 'text-secondary'}`}>
                             {note.sender} {isAi && <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full ml-2">Automated</span>}
                          </div>
                          <div className="text-xs text-text-muted">{new Date(note.time).toLocaleString()}</div>
                       </div>
                    </div>
                    <p className="text-text-light whitespace-pre-wrap">{note.message}</p>
                 </div>
                 );
              })}
           </div>
        )}

        {/* Reply Tool */}
        <div className="glass-panel p-6 mt-2 relative">
           {ticket.status === 'Resolved' && (
              <div className="absolute inset-0 bg-bg-darker/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-xl p-6 text-center">
                 <CheckCircle className="text-success mb-2" size={32} />
                 <h3 className="text-xl font-medium text-success mb-2">Ticket is Resolved</h3>
                 <p className="text-text-muted text-sm max-w-sm">
                   Interaction is locked. Please change the status back to 'Open' or 'In Progress' to add more notes.
                 </p>
              </div>
           )}
           <form onSubmit={handleAddNote}>
              <div className="input-group mb-0">
                 <textarea 
                    className="input-field min-h-[100px]" 
                    placeholder=" "
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                 />
                 <label className="input-label">Type your response or update...</label>
              </div>
              <div className="flex justify-end mt-4">
                 <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={isSubmitting || !noteText.trim()}
                 >
                    {isSubmitting ? <Activity className="animate-spin" size={18} /> : <Send size={18} />}
                    Post Update
                 </button>
              </div>
           </form>
        </div>
      </div>

      {/* Right Column: Metadata & Controls */}
      <div className="flex flex-col gap-6">
         <div className="glass-panel p-6 sticky top-6">
            <h3 className="font-semibold text-lg border-b border-glass-border pb-3 mb-4">Ticket Controls</h3>
            
            <div className="mb-6">
               <label className="block text-xs text-text-muted uppercase tracking-wider font-semibold mb-2">Current Status</label>
               <select 
                 className={`w-full bg-bg-darker border rounded-lg py-3 px-4 text-sm font-medium focus:outline-none transition appearance-none ${getStatusBadge(ticket.status)} ${currentUser?.role === 'user' ? 'opacity-70 cursor-not-allowed' : ''}`}
                 value={ticket.status}
                 onChange={handleStatusChange}
                 disabled={currentUser?.role === 'user'}
               >
                 <option value="Open">Open</option>
                 <option value="In Progress">In Progress</option>
                 <option value="Resolved">Resolved</option>
               </select>
               {currentUser?.role === 'admin' ? (
                 <div className="text-[10px] items-center text-text-muted mt-2 flex gap-1">
                   <Activity size={12}/> Changes apply immediately
                 </div>
               ) : (
                 <div className="text-[10px] text-text-muted mt-2 italic">
                   Only IT Agents can alter status.
                 </div>
               )}
            </div>

            <div className="space-y-4">
               <div>
                  <div className="text-xs text-text-muted mb-1">Priority</div>
                  <span className={`text-xs px-2 py-1 border rounded-md font-semibold ${getPriorityBadge(ticket.priority)}`}>
                     {ticket.priority}
                  </span>
               </div>
               
               <div>
                  <div className="text-xs text-text-muted mb-1">AI Assessed Category</div>
                  <span className="text-sm bg-bg-darker border border-glass-border px-3 py-1 rounded text-text-light">
                     {ticket.category}
                  </span>
               </div>
               
               <div>
                  <div className="text-xs text-text-muted mb-1">Department</div>
                  <div className="text-sm font-medium">{ticket.department}</div>
               </div>
            </div>
         </div>
      </div>

    </div>
  );
};

export default TicketDetails;
