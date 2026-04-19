const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const aiService = require('../services/aiService');

// Get all tickets
router.get('/', async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update standard route overrides to support specific tickets
router.get('/:id', async (req, res) => {
  try {
    // Mongo maps this based on formatting, but assuming frontend sends _id
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    
    const formattedData = ticket.toObject();
    formattedData.id = formattedData._id;
    res.json(formattedData);
  } catch (error) {
     res.status(500).json({ error: error.message });
  }
});

// Create new ticket
router.post('/', async (req, res) => {
  try {
    const newTicket = new Ticket(req.body);
    const savedTicket = await newTicket.save();
    
    const formattedData = savedTicket.toObject();
    formattedData.id = formattedData._id;
    
    // Respond quickly to user so UI doesn't hang!
    res.status(201).json({
      success: true,
      ticketId: savedTicket._id,
      message: 'Ticket created successfully',
      data: formattedData
    });

    // Fire-and-forget: Generate AI auto-reply asynchronously in background
    aiService.generateAutoReply(savedTicket.description).then(async (aiMessage) => {
       savedTicket.notes = savedTicket.notes || [];
       savedTicket.notes.push({
          sender: 'Helpdesk AI',
          message: aiMessage,
          time: new Date()
       });
       await savedTicket.save();
    }).catch(console.error);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Add a note
router.post('/:id/notes', async (req, res) => {
  try {
     const ticket = await Ticket.findById(req.params.id);
     if (!ticket) return res.status(404).json({ error: "Ticket not found" });
     
     ticket.notes = ticket.notes || [];
     ticket.notes.push({
        sender: req.body.sender || 'Agent',
        message: req.body.message,
        time: new Date()
     });
     
     const updated = await ticket.save();
     
     const formattedData = updated.toObject();
     formattedData.id = formattedData._id;
     res.json(formattedData);
  } catch (error) {
     res.status(500).json({ error: error.message });
  }
});

// Update status
router.put('/:id/status', async (req, res) => {
  try {
     const ticket = await Ticket.findById(req.params.id);
     if (!ticket) return res.status(404).json({ error: "Ticket not found" });
     
     ticket.status = req.body.status;
     const updated = await ticket.save();
     
     const formattedData = updated.toObject();
     formattedData.id = formattedData._id;
     res.json(formattedData);
  } catch (error) {
     res.status(500).json({ error: error.message });
  }
});

module.exports = router;
