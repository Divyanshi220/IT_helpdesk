import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, ShieldAlert, LogIn, ChevronRight } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  const handleLogin = (role) => {
    if (!email) {
       alert("Please enter a dummy email address to login.");
       return;
    }
    login(role, email.toLowerCase());
    navigate('/dashboard'); // Route handler will decide if AdminDashboard or UserDashboard based on auth state
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center">
      <div className="glass-panel max-w-md w-full p-8 animate-fadeIn relative overflow-hidden">
        
        {/* Background glow decoration */}
        <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-primary/20 rounded-full blur-[40px]"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-32 h-32 bg-secondary/20 rounded-full blur-[40px]"></div>

        <div className="flex justify-center mb-8">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                <span className="text-2xl font-bold text-text-light">AI</span>
            </div>
        </div>
        
        <h2 className="text-3xl font-bold text-center mb-2">Welcome Back</h2>
        <p className="text-center text-text-muted mb-8">Sign in to the Corporate Helpdesk Portal</p>

        <div className="input-group mb-8">
           <input 
             type="email" 
             className="input-field" 
             placeholder=" "
             value={email}
             onChange={(e) => setEmail(e.target.value)}
             required
           />
           <label className="input-label">Enter Corporate Email</label>
        </div>

        <div className="space-y-4">
          <button 
             onClick={() => handleLogin('user')}
             className="w-full btn bg-bg-dark border border-glass-border hover:bg-glass-bg flex justify-between items-center group py-4"
          >
            <div className="flex items-center gap-3">
               <User className="text-primary group-hover:scale-110 transition-transform" /> 
               <span>Login as <strong>Employee</strong></span>
            </div>
            <ChevronRight size={18} className="text-text-muted group-hover:text-text-light transition-colors" />
          </button>

          <button 
             onClick={() => handleLogin('admin')}
             className="w-full btn bg-bg-dark border border-glass-border hover:bg-glass-bg flex justify-between items-center group py-4"
          >
            <div className="flex items-center gap-3">
               <ShieldAlert className="text-secondary group-hover:scale-110 transition-transform" /> 
               <span>Login as <strong>IT Agent / Admin</strong></span>
            </div>
            <ChevronRight size={18} className="text-text-muted group-hover:text-text-light transition-colors" />
          </button>
        </div>
        
        <div className="mt-8 text-center text-xs text-text-muted flex justify-center items-center gap-2">
           <LogIn size={14}/> Simulated Authentication Portal
        </div>
      </div>
    </div>
  );
};

export default Login;
