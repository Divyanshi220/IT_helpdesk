import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTicketById, updateTicketStatus, addTicketNote } from '../utils/mockApi';
import { ArrowLeft, CheckCircle2, Clock, Activity, Send, User, MessageSquare, Sparkles, MoreHorizontal } from 'lucide-react';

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
      try { const data = await getTicketById(id); setTicket(data); }
      catch (err) { setError('Ticket not found or backend unavailable.'); }
      finally { setIsLoading(false); }
    };
    fetchTicket();
  }, [id]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try { const updated = await updateTicketStatus(id, newStatus); setTicket({ ...ticket, status: updated.status }); }
    catch (err) { console.error(err); }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setIsSubmitting(true);
    try { const updated = await addTicketNote(id, noteText); setTicket(updated); setNoteText(''); }
    catch (err) { console.error(err); }
    finally { setIsSubmitting(false); }
  };

  const getPriorityBadge = (p) => p === 'High' ? 'badge-red' : p === 'Medium' ? 'badge-yellow' : 'badge-green';
  const getStatusBadge = (s) => s === 'Resolved' ? 'badge-green' : s === 'In Progress' ? 'badge-blue' : 'badge-gray';
  const statusLabel = (s) => s === 'In Progress' ? 'Working' : s;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 56px)' }}>
        <Activity className="animate-spin" size={32} style={{ color: '#3b82f6', marginBottom: 12 }} />
        <span style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>Loading ticket...</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div style={{ maxWidth: 400, margin: '80px auto', textAlign: 'center' }} className="animate-fadeIn">
        <div style={{ background: '#fff', borderRadius: 12, padding: 40, border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#ef4444', marginBottom: 16 }}>{error}</h2>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Return to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px', display: 'flex', gap: 32, alignItems: 'flex-start' }} className="animate-fadeIn">
      
      {/* Left: Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Back + Header */}
        <div>
          <button onClick={() => navigate('/dashboard')} style={{
            background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 20, padding: 0, fontFamily: 'inherit',
          }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>{ticket.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600, color: '#94a3b8', background: '#f8fafc', border: '1px solid #f1f5f9', padding: '2px 8px', borderRadius: 4 }}>{ticket.id}</span>
            <span className={`badge ${getStatusBadge(ticket.status)}`}>{statusLabel(ticket.status)}</span>
            <span style={{ fontSize: 11, color: '#cbd5e1' }}>{new Date(ticket.createdAt).toLocaleString()}</span>
          </div>
        </div>

        {/* Original Request */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
          <div style={{ background: '#fafbfc', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #f8fafc' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: '#e2e8f0',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontWeight: 700, fontSize: 14,
            }}>
              {ticket.email[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{ticket.email}</div>
              <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Original Requester</div>
            </div>
          </div>
          <div style={{ padding: 24, fontSize: 14, color: '#475569', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {ticket.description}
          </div>
          {ticket.system && (
            <div style={{ padding: '0 24px 24px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6 }}>System / Asset</div>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', background: '#f8fafc', border: '1px solid #f1f5f9', padding: '4px 10px', borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Activity size={12} style={{ color: '#3b82f6' }} /> {ticket.system}
              </span>
            </div>
          )}
        </div>

        {/* Conversation Thread */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={15} style={{ color: '#3b82f6' }} /> Conversation
          </h3>
          
          {(!ticket.notes || ticket.notes.length === 0) ? (
            <div style={{ textAlign: 'center', padding: 48, border: '1px dashed #e2e8f0', borderRadius: 12, background: '#fafbfc' }}>
              <MessageSquare size={32} style={{ color: '#e2e8f0', margin: '0 auto 8px' }} />
              <p style={{ fontSize: 13, color: '#94a3b8' }}>No responses yet. Waiting for agent reply...</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {ticket.notes.map((note, idx) => {
                const isAi = note.sender === 'Helpdesk AI';
                return (
                  <div key={idx} style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: isAi ? '#3b82f6' : '#e2e8f0',
                      color: isAi ? '#fff' : '#475569',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isAi ? <Sparkles size={16} /> : <User size={16} />}
                    </div>
                    <div style={{
                      flex: 1, borderRadius: 12, padding: 16,
                      background: isAi ? '#eff6ff' : '#fff',
                      border: `1px solid ${isAi ? '#dbeafe' : '#f1f5f9'}`,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: isAi ? '#1e40af' : '#0f172a' }}>{note.sender}</span>
                          {isAi && <span style={{ fontSize: 9, fontWeight: 700, background: '#3b82f6', color: '#fff', padding: '2px 6px', borderRadius: 4, textTransform: 'uppercase' }}>AI</span>}
                        </div>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{new Date(note.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p style={{ fontSize: 13, color: isAi ? '#1e40af' : '#475569', lineHeight: 1.6 }}>{note.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reply Box */}
        <div style={{ position: 'relative' }}>
          {ticket.status === 'Resolved' && (
            <div style={{
              position: 'absolute', inset: -8, background: 'rgba(255,255,255,0.85)', zIndex: 10,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              borderRadius: 16, border: '1px dashed #e2e8f0',
            }}>
              <CheckCircle2 size={28} style={{ color: '#059669', marginBottom: 8 }} />
              <p style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Ticket Resolved</p>
              <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>This thread is now closed.</p>
            </div>
          )}
          <form onSubmit={handleAddNote} style={{
            background: '#fff', borderRadius: 12, padding: 20,
            border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          }}>
            <textarea
              className="form-input"
              style={{ border: 'none', padding: 0, minHeight: 100, resize: 'vertical', fontSize: 14 }}
              placeholder="Type your reply..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 12, borderTop: '1px solid #f8fafc', marginTop: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting || !noteText.trim()}>
                {isSubmitting ? <Activity className="animate-spin" size={16} /> : <Send size={16} />}
                Send Reply
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right: Metadata */}
      <div style={{ width: 280, flexShrink: 0, position: 'sticky', top: 80 }}>
        <div style={{
          background: '#fff', borderRadius: 12, padding: 24,
          border: '1px solid #f1f5f9', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #f8fafc' }}>
            Ticket Details
          </h3>

          {/* Status Control */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Status</label>
            <select
              className="form-input"
              style={{ fontWeight: 600, cursor: currentUser?.role === 'user' ? 'not-allowed' : 'pointer' }}
              value={ticket.status}
              onChange={handleStatusChange}
              disabled={currentUser?.role === 'user'}
            >
              <option value="Open">Open</option>
              <option value="In Progress">Working</option>
              <option value="Resolved">Resolved</option>
            </select>
            {currentUser?.role === 'user' && (
              <p style={{ fontSize: 10, color: '#94a3b8', marginTop: 6, fontStyle: 'italic' }}>Read-only for employees</p>
            )}
          </div>

          {/* Priority */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Priority</span>
            <span className={`badge ${getPriorityBadge(ticket.priority)}`}>{ticket.priority}</span>
          </div>

          {/* Category */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Category</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#3b82f6', background: '#eff6ff', padding: '3px 10px', borderRadius: 4 }}>{ticket.category}</span>
          </div>

          {/* Requester */}
          <div style={{ paddingTop: 16, borderTop: '1px solid #f8fafc' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 10 }}>Requester</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fafbfc', padding: 12, borderRadius: 8
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, background: '#dbeafe', color: '#2563eb',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700,
              }}>
                {ticket.email[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{ticket.email}</div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>{ticket.department}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;
