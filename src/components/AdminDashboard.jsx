import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets } from '../utils/mockApi';
import AnalyticsPanel from './AnalyticsPanel';
import { 
  Search, ChevronRight, Loader2, Inbox, Activity
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchTickets = async () => {
      setIsLoading(true);
      try {
        const data = await getTickets();
        setTickets(data);
      } catch (error) {
        console.error("Failed to fetch tickets:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPriorityBadge = (p) => {
    if (p === 'High') return 'badge-red';
    if (p === 'Medium') return 'badge-yellow';
    return 'badge-green';
  };

  const getStatusBadge = (s) => {
    if (s === 'Resolved') return 'badge-green';
    if (s === 'In Progress') return 'badge-blue';
    return 'badge-gray';
  };

  const statusLabel = (s) => s === 'In Progress' ? 'Working' : s;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 56px)' }}>
        <Loader2 className="animate-spin" size={32} style={{ color: '#3b82f6', marginBottom: 12 }} />
        <span style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>Loading tickets...</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      
      {/* Page Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Dashboard</h1>
        <p style={{ fontSize: 14, color: '#64748b' }}>Overview of all support tickets across the organization.</p>
      </div>

      {/* Metrics Row */}
      <AnalyticsPanel tickets={tickets} />

      {/* Tickets Section */}
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>All Tickets</h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                width: 240, padding: '8px 12px 8px 34px', fontSize: 13,
                border: '1px solid #e2e8f0', borderRadius: 8,
                outline: 'none', fontFamily: 'inherit', background: '#fff',
                transition: 'border-color 0.15s',
              }}
              onFocus={e => e.target.style.borderColor = '#3b82f6'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
              padding: '8px 12px', fontSize: 13, fontWeight: 600,
              border: '1px solid #e2e8f0', borderRadius: 8,
              outline: 'none', fontFamily: 'inherit', background: '#fff', cursor: 'pointer',
            }}
          >
            <option value="All">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">Working</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: '#fff', borderRadius: 12, border: '1px solid #f1f5f9',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)', overflow: 'hidden',
      }}>
        {filteredTickets.length === 0 ? (
          <div style={{ padding: 64, textAlign: 'center' }}>
            <Inbox size={40} style={{ color: '#e2e8f0', margin: '0 auto 12px' }} />
            <p style={{ fontSize: 15, fontWeight: 600, color: '#0f172a' }}>No tickets found</p>
            <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Try adjusting your search or filters.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Requester</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map(ticket => (
                <tr
                  key={ticket.id}
                  className="clickable"
                  onClick={() => navigate(`/ticket/${ticket.id}`)}
                >
                  <td><span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>{ticket.id}</span></td>
                  <td><span style={{ fontWeight: 600, color: '#0f172a' }}>{ticket.title}</span></td>
                  <td><span style={{ fontSize: 12, color: '#64748b' }}>{ticket.email}</span></td>
                  <td><span style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>{ticket.category}</span></td>
                  <td><span className={`badge ${getStatusBadge(ticket.status)}`}>{statusLabel(ticket.status)}</span></td>
                  <td><span className={`badge ${getPriorityBadge(ticket.priority)}`}>{ticket.priority}</span></td>
                  <td style={{ textAlign: 'right' }}><ChevronRight size={16} style={{ color: '#cbd5e1' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 4px', marginTop: 8 }}>
        <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
          Showing {filteredTickets.length} of {tickets.length} tickets
        </span>
      </div>
    </div>
  );
};

export default AdminDashboard;
