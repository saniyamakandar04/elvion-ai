const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

// Gemini API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Nova AI backend is running successfully!",
  });
});

// Chat route
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    console.log("User request received");
    console.log("Messages:", messages);

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "No messages were provided.",
      });
    }

    // Convert frontend messages into Gemini format
    const contents = messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: message.text,
        },
      ],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: contents,
    });

    const reply = response.text;

    res.json({
      reply: reply,
    });

  } catch (error) {
    console.error("Gemini API Error:", error);

    res.status(500).json({
      error: error.message || "Something went wrong with Gemini.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Nova AI backend running on http://localhost:${PORT}`);
});