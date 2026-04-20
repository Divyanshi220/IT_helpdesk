// src/utils/mockApi.js
// Currently functions as the primary API client with graceful fallbacks.

const API_BASE_URL = 'http://localhost:5000/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Fallback Mock Database
let mockTickets = [
  { id: 'TKT-92031', title: 'VPN connection dropping repeatedly', description: 'My VPN drops every 5 minutes when connected to the NY server.', department: 'Engineering', category: 'Network', priority: 'High', status: 'Open', email: 'dev@example.com', createdAt: '2026-04-18T09:12:00Z', notes: [] },
  { id: 'TKT-88219', title: 'Need access to Adobe Creative Cloud', description: 'I am starting a new project and require Photoshop and Illustrator.', department: 'Marketing', category: 'Access', priority: 'Medium', status: 'Resolved', email: 'design@example.com', createdAt: '2026-04-17T14:30:00Z', notes: [{ sender: 'Agent', message: 'License granted and assigned to your email.', time: '2026-04-17T15:00:00Z' }] },
  { id: 'TKT-71923', title: 'Monitor is flickering', description: 'The second monitor flashes black every so often.', department: 'HR', category: 'Hardware', priority: 'Low', status: 'In Progress', email: 'hr@example.com', createdAt: '2026-04-18T10:05:00Z', notes: [{ sender: 'Agent', message: 'I have dispatched a new HDMI cable to your desk.', time: '2026-04-18T10:45:00Z' }] },
  { id: 'TKT-65012', title: 'Cannot log into payroll system', description: 'Keeps saying invalid credentials but I just reset my password.', department: 'Finance', category: 'Software', priority: 'High', status: 'Open', email: 'finance@example.com', createdAt: '2026-04-18T11:45:00Z', notes: [] },
  { id: 'TKT-54911', title: 'Laptop battery draining fast', description: 'Battery dies within an hour of unplugging.', department: 'Sales', category: 'Hardware', priority: 'Medium', status: 'Open', email: 'sales@example.com', createdAt: '2026-04-18T08:20:00Z', notes: [] },
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getTickets = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      headers: getAuthHeader()
    });
    if (!response.ok) throw new Error('Backend unavailable');
    return await response.json();
  } catch (error) {
    console.warn("⚠️ Backend server not reachable. Using fallback mock data.");
    await delay(300);
    return [...mockTickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
};

export const getTicketById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      headers: getAuthHeader()
    });
    if (!response.ok) throw new Error('Ticket not found');
    return await response.json();
  } catch (error) {
    console.warn("⚠️ Backend unavailable. Falling back to mock data for specific ticket.");
    await delay(300);
    const ticket = mockTickets.find(t => t.id === id);
    if (!ticket) throw new Error('Mock Ticket not found');
    return ticket;
  }
};

export const updateTicketStatus = async (id, status) => {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}/status`, {
      method: 'PUT',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!response.ok) throw new Error('Failed to update status');
    return await response.json();
  } catch (error) {
    await delay(400);
    const ticketIndex = mockTickets.findIndex(t => t.id === id);
    if (ticketIndex === -1) throw new Error('Ticket not found');
    mockTickets[ticketIndex].status = status;
    return mockTickets[ticketIndex];
  }
};

export const addTicketNote = async (id, message) => {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${id}/notes`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, sender: 'Agent' })
    });
    if (!response.ok) throw new Error('Failed to add note');
    return await response.json();
  } catch (error) {
    await delay(500);
    const ticketIndex = mockTickets.findIndex(t => t.id === id);
    if (ticketIndex === -1) throw new Error('Ticket not found');
    
    const newNote = {
      sender: 'Agent',
      message,
      time: new Date().toISOString()
    };
    
    if (!mockTickets[ticketIndex].notes) {
      mockTickets[ticketIndex].notes = [];
    }
    
    mockTickets[ticketIndex].notes.push(newNote);
    return mockTickets[ticketIndex];
  }
};


export const submitTicket = async (ticketData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(ticketData)
    });
    if (!response.ok) throw new Error('Failed to create ticket on server');
    return await response.json();
  } catch (error) {
    console.warn("⚠️ Backend server not reachable. Mocking ticket submission.");
    await delay(800);
    
    if (!ticketData.title || !ticketData.description) {
      throw new Error('Title and description are required.');
    }

    const mockId = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
    const newTicket = {
      id: mockId,
      ...ticketData,
      status: 'Open',
      notes: [],
      createdAt: new Date().toISOString()
    };
    mockTickets.push(newTicket);

    const aiResponses = [
      "Hi there. I noticed this is a Network issue. Have you tried disconnecting from the VPN and reconnecting to a different region?",
      "Hello! It looks like you're having trouble with Adobe. Have you logged into the Creative Cloud app directly to re-verify your license?",
      "Hi. Our system detected a potential battery health issue based on your notes. An agent will be with you shortly to run diagnostics."
    ];

    // Simulate asynchronous AI worker
    setTimeout(() => {
       const aiMessage = aiResponses[Math.floor(Math.random() * aiResponses.length)];
       const ticketIndex = mockTickets.findIndex(t => t.id === mockId);
       if(ticketIndex > -1) {
          mockTickets[ticketIndex].notes.push({
             sender: 'Helpdesk AI',
             message: aiMessage,
             time: new Date().toISOString()
          });
       }
    }, 3000);

    return {
      success: true,
      ticketId: mockId,
      message: 'Ticket created successfully (Mocked)',
      data: newTicket
    };
  }
};

export const analyzeDescription = async (description) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ai/analyze`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ description })
    });
    
    if (!response.ok) throw new Error('Live AI failed or unavailable');
    return await response.json();
  } catch (error) {
    // If backend is down, fall back to keyword logic
    await delay(400); 
    
    if (!description || description.trim().length < 5) return null;
    const lowerDesc = description.toLowerCase();

    let suggestedCategory = "Hardware", suggestedPriority = "Low", confidenceScore = 0.50;

    if (lowerDesc.includes('network') || lowerDesc.includes('internet') || lowerDesc.includes('wifi') || lowerDesc.includes('offline')) {
      suggestedCategory = "Network"; confidenceScore = 0.92;
    } else if (lowerDesc.includes('software') || lowerDesc.includes('app') || lowerDesc.includes('crash') || lowerDesc.includes('login') || lowerDesc.includes('password')) {
      suggestedCategory = "Software"; confidenceScore = 0.88;
    }

    if (lowerDesc.includes('urgent') || lowerDesc.includes('down') || lowerDesc.includes('broken') || lowerDesc.includes('critical')) {
      suggestedPriority = "High";
    } else if (lowerDesc.includes('slow') || lowerDesc.includes('error') || lowerDesc.includes('need')) {
      suggestedPriority = "Medium";
    }

    return { suggestedCategory, suggestedPriority, confidenceScore };
  }
};
