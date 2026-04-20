const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { protect } = require('../middleware/auth');

router.post('/analyze', protect, async (req, res) => {
  try {
    const { description } = req.body;
    
    if (!description || description.length < 5) {
      return res.status(400).json({ error: 'Description too short' });
    }

    const aiAnalysis = await aiService.analyzeTicketDescription(description);
    res.json(aiAnalysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
