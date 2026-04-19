import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets } from '../utils/mockApi';
import { useAuth } from '../context/AuthContext';
import { 
  PlusCircle, CheckCircle, Clock, Activity, Inbox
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
        // Filter purely to the current user's email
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
    switch(status) {
      case 'Resolved': return 'bg-success/20 text-success border-success/30';
      case 'In Progress': return 'bg-warning/20 text-warning border-warning/30';
      default: return 'bg-primary/20 text-primary border-primary/30';
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 animate-fadeIn py-12">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            My Helpdesk Requests
          </h1>
          <p className="text-text-muted mt-2">Welcome back. Here are your previously submitted tickets.</p>
        </div>
        <button 
           onClick={() => navigate('/submit')}
           className="btn btn-primary"
        >
           <PlusCircle size={18} /> New Request
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center text-primary">
            <Activity className="animate-spin" size={32} />
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-16 text-center text-text-muted flex flex-col items-center">
            <Inbox className="mb-4 opacity-30" size={64} />
            <h3 className="text-xl font-medium text-text-light mb-2">No Active Tickets</h3>
            <p className="max-w-md">You haven't submitted any IT requests yet. Click the "New Request" button above if you need assistance!</p>
          </div>
        ) : (
          <div className="flex flex-col">
              {tickets.map((ticket, idx) => (
                 <div 
                   key={ticket.id}
                   onClick={() => navigate(`/ticket/${ticket.id}`)}
                   className={`p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-white/5 transition group ${idx !== tickets.length - 1 ? 'border-b border-glass-border/50' : ''}`}
                 >
                    <div className="flex-1">
                       <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono text-xs text-text-muted">{ticket.id}</span>
                          <span className={`text-xs px-2 py-0.5 border rounded-md font-semibold flex items-center gap-1 ${getStatusBadge(ticket.status)}`}>
                             {ticket.status === 'Open' && <Clock size={10} />}
                             {ticket.status === 'Resolved' && <CheckCircle size={10} />}
                             {ticket.status === 'In Progress' && <Activity size={10} />}
                             {ticket.status}
                          </span>
                       </div>
                       <h3 className="text-lg font-medium group-hover:text-primary transition">{ticket.title}</h3>
                       <div className="text-sm text-text-muted mt-1 flex gap-3">
                          <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{ticket.category}</span>
                       </div>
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
