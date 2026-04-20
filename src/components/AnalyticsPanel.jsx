import React from 'react';
import { Inbox, Clock, Activity, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

const AnalyticsPanel = ({ tickets }) => {
  const total = tickets.length;
  const open = tickets.filter(t => t.status === 'Open').length;
  const working = tickets.filter(t => t.status === 'In Progress').length;
  const resolved = tickets.filter(t => t.status === 'Resolved').length;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (circumference * resolutionRate) / 100;

  const cardStyle = {
    background: '#fff',
    borderRadius: 12,
    border: '1px solid #f1f5f9',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: 16,
      marginBottom: 32,
    }}>
      <MetricCard label="Total Tickets" value={total} icon={Inbox} trend="+8%" trendUp iconBg="#f1f5f9" iconColor="#475569" style={cardStyle} />
      <MetricCard label="Open" value={open} icon={Clock} trend="-2%" trendUp={false} iconBg="#fef3c7" iconColor="#d97706" style={cardStyle} />
      <MetricCard label="Working" value={working} icon={Activity} trend="+12%" trendUp iconBg="#dbeafe" iconColor="#2563eb" style={cardStyle} />
      <MetricCard label="Resolved" value={resolved} icon={CheckCircle} trend="+15%" trendUp iconBg="#d1fae5" iconColor="#059669" style={cardStyle} />

      {/* Resolution Ring */}
      <div style={{ ...cardStyle, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ position: 'relative', width: 64, height: 64, marginBottom: 8 }}>
          <svg width="64" height="64" viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="48" cy="48" r="40" stroke="#f1f5f9" strokeWidth="8" fill="none" />
            <circle
              cx="48" cy="48" r="40"
              stroke="#3b82f6" strokeWidth="8" fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="progress-ring"
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column',
          }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{resolutionRate}%</span>
          </div>
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textAlign: 'center' }}>Resolution Rate</span>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, icon: Icon, trend, trendUp, iconBg, iconColor, style }) => (
  <div style={style}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: iconBg, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={18} style={{ color: iconColor }} />
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 3,
        fontSize: 11, fontWeight: 600,
        color: trendUp ? '#059669' : '#ef4444',
      }}>
        {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {trend}
      </div>
    </div>
    <div style={{ fontSize: 28, fontWeight: 700, color: '#0f172a', lineHeight: 1, marginBottom: 4 }}>{value}</div>
    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>{label}</div>
  </div>
);

export default AnalyticsPanel;
