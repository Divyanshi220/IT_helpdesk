import React, { createContext, useContext, useState, useCallback } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

// Seed notifications based on existing mock ticket data
const seedNotifications = () => [
  {
    id: 'n1',
    type: 'ai_reply',
    title: 'AI responded to TKT-71923',
    message: 'I have dispatched a new HDMI cable to your desk.',
    ticketId: 'TKT-71923',
    time: '2026-04-18T10:45:00Z',
    read: false,
  },
  {
    id: 'n2',
    type: 'status_change',
    title: 'TKT-88219 marked Resolved',
    message: 'License granted and assigned to your email.',
    ticketId: 'TKT-88219',
    time: '2026-04-17T15:00:00Z',
    read: true,
  },
  {
    id: 'n3',
    type: 'new_ticket',
    title: 'New ticket: Cannot log into payroll',
    message: 'Submitted by finance@example.com — Priority: High',
    ticketId: 'TKT-65012',
    time: '2026-04-18T11:45:00Z',
    read: false,
  },
  {
    id: 'n4',
    type: 'new_ticket',
    title: 'New ticket: Laptop battery draining',
    message: 'Submitted by sales@example.com — Priority: Medium',
    ticketId: 'TKT-54911',
    time: '2026-04-18T08:20:00Z',
    read: true,
  },
];

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(seedNotifications());

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = useCallback((notification) => {
    setNotifications(prev => [{
      id: `n-${Date.now()}`,
      time: new Date().toISOString(),
      read: false,
      ...notification,
    }, ...prev]);
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount,
      addNotification, markAsRead, markAllRead, clearAll,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
