import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets } from '../utils/mockApi';
import { useAuth } from '../context/AuthContext';
import AnalyticsPanel from './AnalyticsPanel';
import { 
  PlusCircle, Clock, Inbox, ChevronRight, Activity, Loader2
} from 'lucide-react';

const UserDashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      setIsLoading(true);
      try {
        const data = await getTickets();
        const userTickets = data.filter(t => t.email.toLowerCase() === currentUser.email);
        setTickets(userTickets);
      } catch (error) {
        console.error("Failed to fetch tickets:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (currentUser) fetchTickets();
  }, [currentUser]);

  const getStatusBadge = (status) => {
    if (status === 'Resolved') return 'badge-green';
    if (status === 'In Progress') return 'badge-blue';
    return 'badge-gray';
  };

  const statusLabel = (s) => s === 'In Progress' ? 'Working' : s;

  const getPriorityBadge = (p) => {
    if (p === 'High') return 'badge-red';
    if (p === 'Medium') return 'badge-yellow';
    return 'badge-green';
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 56px)' }}>
        <Loader2 className="animate-spin" size={32} style={{ color: '#3b82f6', marginBottom: 12 }} />
        <span style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>Loading your tickets...</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>My Tickets</h1>
          <p style={{ fontSize: 14, color: '#64748b' }}>Track the status of your support requests.</p>
        </div>
        <button
          onClick={() => navigate('/submit')}
          className="btn btn-primary"
          style={{ padding: '10px 20px', borderRadius: 10, fontWeight: 600, fontSize: 13 }}
        >
          <PlusCircle size={16} /> New Request
        </button>
      </div>

      {/* Metrics Row */}
      <AnalyticsPanel tickets={tickets} />

      {/* Ticket List */}
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Recent Activity</h2>
      </div>

      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #f1f5f9',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden',
      }}>
        {tickets.length === 0 ? (
          <div style={{ padding: 64, textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: '#f8fafc',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px', border: '1px solid #f1f5f9',
            }}>
              <Inbox size={28} style={{ color: '#cbd5e1' }} />
            </div>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>No tickets yet</p>
            <p style={{ fontSize: 13, color: '#94a3b8', maxWidth: 300, margin: '0 auto 20px' }}>
              Everything looks good! Create a ticket when you need IT support.
            </p>
            <button
              onClick={() => navigate('/submit')}
              className="btn btn-primary"
              style={{ padding: '10px 24px', borderRadius: 10, fontWeight: 600, fontSize: 13 }}
            >
              Create First Ticket
            </button>
          </div>
        ) : (
          <div>
            {tickets.map((ticket, idx) => (
              <div
                key={ticket.id}
                onClick={() => navigate(`/ticket/${ticket.id}`)}
                style={{
                  padding: '20px 24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', transition: 'background 0.15s',
                  borderBottom: idx < tickets.length - 1 ? '1px solid #f8fafc' : 'none',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <div style={{ flex: 1, overflow: 'hidden', paddingRight: 24 }}>
                  {/* Top row: ID + badges */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
                      color: '#94a3b8', fontWeight: 600, background: '#f8fafc',
                      border: '1px solid #f1f5f9', padding: '2px 8px', borderRadius: 4,
                    }}>{ticket.id}</span>
                    <span className={`badge ${getStatusBadge(ticket.status)}`}>{statusLabel(ticket.status)}</span>
                    <span className={`badge ${getPriorityBadge(ticket.priority)}`}>{ticket.priority}</span>
                  </div>
                  
                  {/* Title */}
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ticket.title}
                  </h3>
                  
                  {/* Meta */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: '#94a3b8' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {new Date(ticket.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span>•</span>
                    <span>{ticket.category}</span>
                  </div>
                </div>

                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  border: '1px solid #f1f5f9', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  color: '#cbd5e1', flexShrink: 0, transition: 'all 0.15s',
                }}>
                  <ChevronRight size={18} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
