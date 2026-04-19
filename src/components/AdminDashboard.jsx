import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets } from '../utils/mockApi';
import { 
  Activity, CheckCircle, Clock, AlertTriangle, 
  Search, Filter, Inbox
} from 'lucide-react';

const Dashboard = () => {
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

  // Compute Metrics
  const totalOpen = tickets.filter(t => t.status === 'Open').length;
  const highPriority = tickets.filter(t => t.priority === 'High' && t.status !== 'Resolved').length;
  const resolved = tickets.filter(t => t.status === 'Resolved').length;

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fadeIn py-12">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            IT Helpdesk Dashboard
          </h1>
          <p className="text-text-muted mt-2">Manage and monitor all incoming requests.</p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <Inbox size={20} className="text-primary" /> Total Tickets
          </div>
          <div className="text-4xl font-bold">{tickets.length}</div>
        </div>
        <div className="glass-panel p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <Activity size={20} className="text-primary" /> Open Tickets
          </div>
          <div className="text-4xl font-bold">{totalOpen}</div>
        </div>
        <div className="glass-panel p-6 flex flex-col gap-2 relative overflow-hidden">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <AlertTriangle size={20} className="text-error" /> High Priority
          </div>
          <div className="text-4xl font-bold text-error">{highPriority}</div>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <AlertTriangle size={100} />
          </div>
        </div>
        <div className="glass-panel p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-text-muted mb-2">
            <CheckCircle size={20} className="text-success" /> Resolved
          </div>
          <div className="text-4xl font-bold text-success">{resolved}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-panel p-4 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center bg-opacity-40">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-muted" size={18} />
          <input 
            type="text" 
            placeholder="Search tickets by ID or Title..." 
            className="w-full bg-bg-darker border border-glass-border rounded-lg py-2 pl-10 pr-4 text-text-light focus:outline-none focus:border-primary transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter size={18} className="text-text-muted" />
            <select 
              className="w-full md:w-48 bg-bg-darker border border-glass-border rounded-lg py-2 px-3 text-text-light focus:outline-none focus:border-primary transition appearance-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-panel overflow-x-auto">
        {isLoading ? (
          <div className="p-12 flex justify-center text-primary">
            <Activity className="animate-spin" size={32} />
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-12 text-center text-text-muted">
            <Inbox className="mx-auto mb-4 opacity-50" size={48} />
            <p className="text-lg">No tickets found matching your criteria.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-glass-border bg-bg-darker/50">
                <th className="p-4 font-medium text-text-muted">Ticket ID</th>
                <th className="p-4 font-medium text-text-muted">Subject</th>
                <th className="p-4 font-medium text-text-muted">Requester</th>
                <th className="p-4 font-medium text-text-muted">Category</th>
                <th className="p-4 font-medium text-text-muted">Priority</th>
                <th className="p-4 font-medium text-text-muted">Status</th>
                <th className="p-4 font-medium text-text-muted">Created</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr 
                  key={ticket.id} 
                  className="border-b border-glass-border/50 hover:bg-white/5 transition group cursor-pointer"
                  onClick={() => navigate(`/ticket/${ticket.id}`)}
                >
                  <td className="p-4">
                    <span className="font-mono text-text-muted group-hover:text-primary transition">{ticket.id}</span>
                  </td>
                  <td className="p-4 font-medium truncate max-w-[250px]">{ticket.title}</td>
                  <td className="p-4 text-text-muted text-sm">{ticket.email}</td>
                  <td className="p-4">
                    <span className="text-sm bg-bg-dark border border-glass-border px-2 py-1 rounded text-text-muted">
                      {ticket.category}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 border rounded-md font-semibold ${getPriorityBadge(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 border rounded-md font-semibold flex items-center inline-flex gap-1 ${getStatusBadge(ticket.status)}`}>
                      {ticket.status === 'Open' && <Clock size={12} />}
                      {ticket.status === 'Resolved' && <CheckCircle size={12} />}
                      {ticket.status === 'In Progress' && <Activity size={12} />}
                      {ticket.status}
                    </span>
                  </td>
                  <td className="p-4 text-text-muted text-sm">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
