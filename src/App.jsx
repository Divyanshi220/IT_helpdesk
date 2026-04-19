import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import SubmitTicket from './components/SubmitTicket';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import TicketDetails from './components/TicketDetails';
import Login from './components/Login';
import { LayoutDashboard, PlusCircle, LogOut, User } from 'lucide-react';

const Navigation = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Don't show nav on login page
  if (!currentUser) return null;

  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/ticket');

  const handleLogout = () => {
     logout();
     navigate('/');
  };

  return (
    <nav className="glass-panel mx-6 mt-6 p-4 flex flex-col md:flex-row justify-between items-center gap-4 bg-opacity-30">
      <div className="flex items-center gap-2 font-bold text-xl text-text-light">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">AI</div>
        Helpdesk
      </div>
      
      <div className="flex flex-wrap items-center justify-center gap-4">
        {currentUser.role === 'user' && (
           <Link 
             to="/submit" 
             className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${!isDashboard ? 'bg-primary/20 text-primary border border-primary/30' : 'text-text-muted hover:text-text-light'}`}
           >
             <PlusCircle size={18} /> Submit Ticket
           </Link>
        )}
        
        <Link 
          to="/dashboard" 
          className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${isDashboard ? 'bg-primary/20 text-primary border border-primary/30' : 'text-text-muted hover:text-text-light'}`}
        >
          <LayoutDashboard size={18} /> Dashboard
        </Link>
        
        <div className="h-6 w-[1px] bg-glass-border mx-2 hidden md:block"></div>
        
        <div className="flex items-center gap-3 text-sm">
           <div className="flex items-center gap-2 text-text-muted bg-bg-darker px-3 py-1.5 rounded-full border border-glass-border">
              <User size={14} className={currentUser.role === 'admin' ? 'text-secondary' : 'text-primary'} />
              <span className="truncate max-w-[120px]">{currentUser.email}</span>
           </div>
           
           <button onClick={handleLogout} className="text-text-muted hover:text-error transition flex items-center gap-1" title="Logout">
              <LogOut size={16} /> <span className="md:hidden">Logout</span>
           </button>
        </div>
      </div>
    </nav>
  );
};

// Protect Routes logic
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser } = useAuth();
  
  if (!currentUser) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
     return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Dynamic Dashboard logic
const DashboardRouter = () => {
   const { currentUser } = useAuth();
   return currentUser.role === 'admin' ? <AdminDashboard /> : <UserDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-container">
          <Navigation />
          <Routes>
            <Route path="/" element={<Login />} />
            
            <Route path="/submit" element={
              <ProtectedRoute allowedRoles={['user']}>
                 <SubmitTicket />
              </ProtectedRoute>
            } />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                 <DashboardRouter />
              </ProtectedRoute>
            } />
            
            <Route path="/ticket/:id" element={
              <ProtectedRoute>
                 <TicketDetails />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
