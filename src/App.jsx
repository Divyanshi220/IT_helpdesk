import React, { useState, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import SubmitTicket from './components/SubmitTicket';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import TicketDetails from './components/TicketDetails';
import Login from './components/Login';
import { LayoutDashboard, PlusCircle, LogOut, Bell, Sparkles, AlertCircle, CheckCircle, X, Trash2 } from 'lucide-react';

const Navigation = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  if (!currentUser) return null;

  const isSubmit = location.pathname === '/submit';
  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/ticket');

  const handleLogout = () => { logout(); navigate('/'); };

  const displayName = (() => {
    const local = currentUser.email.split('@')[0];
    return local.split(/[._-]/).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
  })();

  const roleLabel = currentUser.role === 'admin' ? 'IT Administrator' : 'Employee';
  const avatarLetter = displayName.charAt(0);

  return (
    <header style={{
      background: '#fff', borderBottom: '1px solid #eef0f2',
      height: 56, display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', padding: '0 24px',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32, height: '100%' }}>
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 11, fontWeight: 800,
          }}>AI</div>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Helpdesk</span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 4, height: '100%' }}>
          {currentUser.role === 'user' && (
            <NavLink to="/submit" active={isSubmit} icon={<PlusCircle size={15} />} label="New Ticket" />
          )}
          <NavLink to="/dashboard" active={isDashboard} icon={<LayoutDashboard size={15} />} label="Dashboard" />
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <NotificationBell navigate={navigate} />
        <div style={{ width: 1, height: 24, background: '#f1f5f9' }} />
        <ProfileDropdown
          currentUser={currentUser} displayName={displayName}
          roleLabel={roleLabel} avatarLetter={avatarLetter} onLogout={handleLogout}
        />
      </div>
    </header>
  );
};

/* ── Notification Bell + Panel ── */
const NotificationBell = ({ navigate }) => {
  const { notifications, unreadCount, markAsRead, markAllRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getIcon = (type) => {
    if (type === 'ai_reply') return <Sparkles size={14} style={{ color: '#3b82f6' }} />;
    if (type === 'status_change') return <CheckCircle size={14} style={{ color: '#22c55e' }} />;
    return <AlertCircle size={14} style={{ color: '#f59e0b' }} />;
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: open ? '#0f172a' : '#94a3b8', position: 'relative',
          padding: 6, display: 'flex', borderRadius: 8,
          transition: 'color 0.15s',
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            minWidth: 16, height: 16, borderRadius: 999,
            background: '#ef4444', color: '#fff',
            fontSize: 9, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #fff', padding: '0 4px',
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: -40, top: 'calc(100% + 12px)',
          width: 360, background: '#fff', borderRadius: 16,
          boxShadow: '0 12px 40px rgba(0,0,0,0.14)', border: '1px solid #f1f5f9',
          zIndex: 200, overflow: 'hidden',
        }} className="animate-fadeIn">
          
          {/* Header */}
          <div style={{
            padding: '16px 20px', display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', borderBottom: '1px solid #f8fafc',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Notifications</span>
              {unreadCount > 0 && (
                <span style={{
                  fontSize: 10, fontWeight: 700, color: '#3b82f6',
                  background: '#eff6ff', padding: '2px 8px', borderRadius: 999,
                }}>
                  {unreadCount} new
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {unreadCount > 0 && (
                <button onClick={markAllRead} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 11, fontWeight: 600, color: '#3b82f6', padding: 0,
                  fontFamily: 'inherit',
                }}>
                  Mark all read
                </button>
              )}
              {notifications.length > 0 && (
                <button onClick={clearAll} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#94a3b8', padding: 2, display: 'flex',
                }}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Notification List */}
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center' }}>
                <Bell size={28} style={{ color: '#e2e8f0', margin: '0 auto 10px' }} />
                <p style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>All caught up!</p>
                <p style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>No notifications to show.</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    markAsRead(notif.id);
                    if (notif.ticketId) { navigate(`/ticket/${notif.ticketId}`); setOpen(false); }
                  }}
                  style={{
                    padding: '14px 20px', display: 'flex', gap: 12,
                    cursor: notif.ticketId ? 'pointer' : 'default',
                    background: notif.read ? '#fff' : '#fafbff',
                    borderBottom: '1px solid #fafbfc',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = notif.read ? '#fff' : '#fafbff'}
                >
                  {/* Icon */}
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                    background: notif.type === 'ai_reply' ? '#eff6ff' : notif.type === 'status_change' ? '#f0fdf4' : '#fffbeb',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 2,
                  }}>
                    {getIcon(notif.type)}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                      <span style={{ fontSize: 13, fontWeight: notif.read ? 500 : 700, color: '#0f172a' }}>{notif.title}</span>
                      {!notif.read && (
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', flexShrink: 0 }} />
                      )}
                    </div>
                    <p style={{
                      fontSize: 12, color: '#64748b', lineHeight: 1.4,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>{notif.message}</p>
                    <span style={{ fontSize: 10, color: '#94a3b8', marginTop: 4, display: 'block' }}>{timeAgo(notif.time)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Profile Dropdown ── */
const ProfileDropdown = ({ currentUser, displayName, roleLabel, avatarLetter, onLogout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          cursor: 'pointer', padding: '4px 4px 4px 12px',
          borderRadius: 999, border: '1px solid #f1f5f9',
          background: '#fff', transition: 'all 0.15s',
        }}
      >
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', lineHeight: 1.2 }}>{displayName}</div>
          <div style={{ fontSize: 10, fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{roleLabel}</div>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: currentUser.role === 'admin'
              ? 'linear-gradient(135deg, #6366f1, #4f46e5)'
              : 'linear-gradient(135deg, #3b82f6, #2563eb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 13, fontWeight: 700,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}>
            {avatarLetter}
          </div>
          <div style={{
            position: 'absolute', bottom: -1, right: -1,
            width: 10, height: 10, borderRadius: '50%',
            background: '#22c55e', border: '2px solid #fff',
          }} />
        </div>
      </div>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 'calc(100% + 8px)',
          width: 210, background: '#fff', borderRadius: 12,
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9',
          padding: 4, zIndex: 100,
        }} className="animate-fadeIn">
          <div style={{ padding: '12px 14px', borderBottom: '1px solid #f8fafc' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, marginBottom: 2 }}>Signed in as</div>
            <div style={{ fontSize: 12, color: '#0f172a', fontWeight: 600 }}>{currentUser.email}</div>
          </div>
          <button
            onClick={onLogout}
            style={{
              width: '100%', textAlign: 'left', padding: '10px 14px',
              fontSize: 13, color: '#ef4444', fontWeight: 600,
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
              borderRadius: 8, marginTop: 4, fontFamily: 'inherit',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

const NavLink = ({ to, active, icon, label }) => (
  <Link
    to={to}
    style={{
      display: 'flex', alignItems: 'center', gap: 6, height: '100%',
      padding: '0 14px', fontSize: 13, fontWeight: 600,
      color: active ? '#0f172a' : '#64748b',
      textDecoration: 'none', position: 'relative',
      transition: 'color 0.15s ease',
    }}
    onMouseEnter={e => { if (!active) e.currentTarget.style.color = '#0f172a'; }}
    onMouseLeave={e => { if (!active) e.currentTarget.style.color = '#64748b'; }}
  >
    {icon} {label}
    {active && (
      <div style={{
        position: 'absolute', bottom: 0, left: 14, right: 14,
        height: 2, background: '#3b82f6', borderRadius: '2px 2px 0 0',
      }} />
    )}
  </Link>
);

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const DashboardRouter = () => {
   const { currentUser } = useAuth();
   return currentUser.role === 'admin' ? <AdminDashboard /> : <UserDashboard />;
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navigation />
            <main style={{ flex: 1, overflowY: 'auto' }}>
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/submit" element={<ProtectedRoute allowedRoles={['user']}><SubmitTicket /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />
                <Route path="/ticket/:id" element={<ProtectedRoute><TicketDetails /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
