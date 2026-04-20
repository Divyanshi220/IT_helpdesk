import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User as UserIcon, ShieldAlert, LogIn, ChevronRight, UserPlus, Mail, Lock, UserCircle } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { name, email, password, role } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister ? formData : { email, password };

    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        login(data);
        navigate('/dashboard');
      } else {
        setError(data.message || data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Server connection failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 32, background: '#fafbfc',
    }}>
      <div style={{
        maxWidth: 420, width: '100%', padding: 40,
        background: '#fff', borderRadius: 16,
        border: '1px solid #f1f5f9',
        boxShadow: '0 10px 40px rgba(0,0,0,0.06)',
      }} className="animate-fadeIn">
        
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(37,99,235,0.25)',
          }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>AI</span>
          </div>
        </div>
        
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p style={{ fontSize: 14, color: '#64748b' }}>
            {isRegister ? 'Join the AI Helpdesk platform' : 'Sign in to your corporate account'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{
            padding: '12px 16px', background: '#fef2f2', border: '1px solid #fee2e2',
            borderRadius: 8, color: '#ef4444', fontSize: 13, fontWeight: 500,
            marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8
          }}>
            <ShieldAlert size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div style={{ marginBottom: 20 }}>
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <UserCircle size={18} />
                </span>
                <input 
                  type="text" 
                  name="name"
                  className="form-input" 
                  placeholder="John Doe"
                  value={name}
                  onChange={onChange}
                  style={{ paddingLeft: 40 }}
                  required
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: 20 }}>
            <label className="form-label">Work Email</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Mail size={18} />
              </span>
              <input 
                type="email" 
                name="email"
                className="form-input" 
                placeholder="john@example.com"
                value={email}
                onChange={onChange}
                style={{ paddingLeft: 40 }}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Lock size={18} />
              </span>
              <input 
                type="password" 
                name="password"
                className="form-input" 
                placeholder="••••••••"
                value={password}
                onChange={onChange}
                style={{ paddingLeft: 40 }}
                required
              />
            </div>
          </div>

          {isRegister && (
            <div style={{ marginBottom: 24 }}>
              <label className="form-label">Account Type</label>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'user'})}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                    border: `1px solid ${role === 'user' ? '#3b82f6' : '#e2e8f0'}`,
                    background: role === 'user' ? '#eff6ff' : '#fff',
                    color: role === 'user' ? '#2563eb' : '#64748b',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >Employee</button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'admin'})}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                    border: `1px solid ${role === 'admin' ? '#4f46e5' : '#e2e8f0'}`,
                    background: role === 'admin' ? '#eef2ff' : '#fff',
                    color: role === 'admin' ? '#4f46e5' : '#64748b',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >IT Agent</button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '14px', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'transform 0.1s active',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Processing...' : (isRegister ? 'Create Account' : 'Sign In')}
            {!loading && <ChevronRight size={18} />}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button
            onClick={() => setIsRegister(!isRegister)}
            style={{
              background: 'none', border: 'none', color: '#3b82f6',
              fontSize: 14, fontWeight: 600, cursor: 'pointer',
              fontFamily: 'inherit'
            }}
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register Now"}
          </button>
        </div>
        
        {/* Footer */}
        <div style={{
          marginTop: 32, paddingTop: 20,
          borderTop: '1px solid #f8fafc',
          textAlign: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 10, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            <LogIn size={11} /> Secure Authentication System
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
