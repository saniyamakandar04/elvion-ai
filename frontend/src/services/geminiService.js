const API_URL = "http://localhost:5000/api/chat";

/**
 * Error class used by the chatbot when the backend returns an error.
 */
export class GeminiError extends Error {
  constructor(message, kind = "unknown") {
    super(message);
    this.name = "GeminiError";
    this.kind = kind;
  }
}

/**
 * Sends the conversation to our Node.js backend.
 *
 * IMPORTANT:
 * React does NOT call Gemini directly.
 * The request goes:
 *
 * React → Node.js backend → Gemini → Node.js backend → React
 */
export async function sendMessageToGemini(messages) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        messages: messages,
      }),
    });

    // Try to read the server response
    const data = await response.json();

    // Backend returned an error
    if (!response.ok) {
      throw new GeminiError(
        data.error || "The server returned an error.",
        "server"
      );
    }

    // Make sure we actually received a reply
    if (!data.reply) {
      throw new GeminiError(
        "The server did not return a chatbot response.",
        "server"
      );
    }

    return data.reply;

  } catch (error) {
    console.error("Chat API Error:", error);

    // Keep our custom error
    if (error instanceof GeminiError) {
      throw error;
    }

    // Frontend cannot connect to backend
    throw new GeminiError(
      "Failed to connect to Nova AI backend. Make sure the backend is running on http://localhost:5000.",
      "network"
    );
  }
}