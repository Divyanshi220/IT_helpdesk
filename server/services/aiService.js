const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.analyzeTicketDescription = async (description) => {
  try {
    const prompt = `
    You are an IT Helpdesk AI Assistant. 
    Analyze the following IT support description and categorize it.
    
    Category must be one of: ["Hardware", "Software", "Network", "Access"]
    Priority must be one of: ["Low", "Medium", "High"]
    
    Provide your output exactly as a JSON object, e.g. {"suggestedCategory": "Network", "suggestedPriority": "High", "confidenceScore": 0.95}

    Description: "${description}"
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error("OpenAI Error:", error.message);
    throw new Error('AI Analysis Failed');
  }
};

exports.generateAutoReply = async (description) => {
  try {
    const prompt = `
    You are "Helpdesk AI", an automated IT support agent.
    A user just submitted a ticket with this description: "${description}"
    
    Write a brief, polite response (2 sentences max) offering an immediate troubleshooting step or assurance that fits the problem.
    Do NOT use JSON. Return only the raw text message.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.6,
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error("OpenAI Auto-Responder Error:", error.message);
    return "Hi there, our AI is currently offline, but a human agent has been notified and will assist you shortly.";
  }
};
