import { useEffect, useRef, useState } from "react";
import {
  Send,
  Plus,
  Menu,
  X,
  Sparkles,
  Bot,
  User,
  Trash2,
  Film,
  Code2,
  Lightbulb,
  Cpu,
  Mic,
  Volume2,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/chat";

const suggestions = [
  {
    icon: Film,
    title: "Movie ideas",
    text: "Suggest some great movies to watch",
  },
  {
    icon: Code2,
    title: "Learn coding",
    text: "Explain React to me like a beginner",
  },
  {
    icon: Lightbulb,
    title: "Get ideas",
    text: "Give me some innovative startup ideas",
  },
  {
    icon: Cpu,
    title: "Explore AI",
    text: "What can artificial intelligence do?",
  },
];

function App() {
  const [speakingMessage, setSpeakingMessage] = useState(null);
  const [isListening, setIsListening] = useState(false);

  

const speakResponse = (text, index) => {
  if (!("speechSynthesis" in window)) {
    alert("Text-to-speech is not supported in this browser.");
    return;
  }

  // If the same message is currently speaking, stop it
  if (speakingMessage === index) {
    window.speechSynthesis.cancel();
    setSpeakingMessage(null);
    return;
  }

  // Stop anything currently speaking
  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);

  speech.rate = 1;
  speech.pitch = 1;
  speech.volume = 1;

  speech.onstart = () => {
    setSpeakingMessage(index);
  };

  speech.onend = () => {
    setSpeakingMessage(null);
  };

  speech.onerror = () => {
    setSpeakingMessage(null);
  };

  window.speechSynthesis.speak(speech);
};

  
  

const startVoiceInput = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Voice input is not supported. Please use Google Chrome.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    setIsListening(true);
  };

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;

    setInput((previousText) => {
      if (previousText.trim()) {
        return previousText + " " + spokenText;
      }

      return spokenText;
    });
  };

  recognition.onerror = (event) => {
    console.error("Voice recognition error:", event.error);
    setIsListening(false);
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  recognition.start();
};



  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(messageText = input) {
    const text = messageText.trim();

    if (!text || loading) {
      return;
    }

    setInput("");
    setError("");

    const userMessage = {
      id: Date.now(),
      role: "user",
      text: text,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      const assistantMessage = {
        id: Date.now() + 1,
        role: "assistant",
        text: data.reply,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Unable to connect to ELVION AI. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  function handleSuggestion(text) {
    sendMessage(text);
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setError("");
  }

  function deleteMessage(id) {
    setMessages((previous) =>
      previous.filter((message) => message.id !== id)
    );
  }

  return (
    <div className="nova-app">

      

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>

        <div className="sidebar-top">

          <div className="brand">
            <div className="brand-icon">
              <Sparkles size={20} />
            </div>

            <div>
              <h1>ELVION</h1>
              <span>AI ASSISTANT</span>
            </div>
          </div>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>

          <button
            className="new-chat"
            onClick={newChat}
          >
            <Plus size={18} />
            New Chat
          </button>

        </div>

        <div className="sidebar-content">

          <div className="sidebar-label">
            YOUR ASSISTANT
          </div>

          <div className="assistant-card">
            <div className="assistant-avatar">
              <Bot size={20} />
            </div>

            <div>
              <strong>ELVION AI</strong>
              <span>Ready to help</span>
            </div>

            <div className="online-dot"></div>
          </div>

          <div className="sidebar-label">
            CAPABILITIES
          </div>

          <div className="capability">
            <Sparkles size={16} />
            <span>General questions</span>
          </div>

          <div className="capability">
            <Code2 size={16} />
            <span>Programming help</span>
          </div>

          <div className="capability">
            <Film size={16} />
            <span>Entertainment</span>
          </div>

          <div className="capability">
            <Lightbulb size={16} />
            <span>Ideas & creativity</span>
          </div>

        </div>

        <div className="sidebar-footer">
          <span>ELVION AI</span>
          <small>Powered by Gemini</small>
        </div>

      </aside>

      {/* MAIN */}
      <main className="main">

        {/* HEADER */}
        <header className="header">

          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="header-bot">
            <Bot size={19} />
          </div>

          <div className="header-info">
            <strong>ELVION AI</strong>
            <span>
              <i></i> Online
            </span>
          </div>

          <div className="header-spacer"></div>

          <button
            className="header-new-chat"
            onClick={newChat}
          >
            <Plus size={17} />
            New Chat
          </button>

        </header>

        {/* CHAT AREA */}
        <section className="chat-area">

          {messages.length === 0 ? (

            <div className="welcome">

              <div className="welcome-icon">
                <Sparkles size={32} />
              </div>

              <h2>
                What can I help you discover?
                 
              </h2>

              <p>
                Ask ELVION anything — technology, coding,
                movies, ideas, education, or just have a
                conversation.
              </p>

              <div className="suggestions">

                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      className="suggestion-card"
                      key={item.title}
                      onClick={() =>
                        handleSuggestion(item.text)
                      }
                    >
                      <div className="suggestion-icon">
                        <Icon size={20} />
                      </div>

                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.text}</span>
                      </div>
                    </button>
                  );
                })}

              </div>

            </div>

          ) : (

            <div className="messages">

              {messages.map((message) => (

                <div
                  key={message.id}
                  className={`message ${
                    message.role === "user"
                      ? "user-message"
                      : "assistant-message"
                  }`}
                >

                  <div className="message-avatar">

                    {message.role === "user" ? (
                      <User size={17} />
                    ) : (
                      <Sparkles size={17} />
                    )}

                  </div>

                  <div className="message-content">

  
  

                    <div className="message-name">
                      {message.role === "user"
                        ? "You"
                        : "NOVA"}
                    </div>

                    <div className="message-bubble">
                      {message.text}
                    </div>

                  
                        </div>
                  {message.role === "user" && (
                    <button
                      className="delete-message"
                      onClick={() =>
                        deleteMessage(message.id)
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  )}

                </div>

              ))}

              {loading && (

                <div className="message assistant-message">

                  <div className="message-avatar">
                    <Sparkles size={17} />
                  </div>

                  <div className="message-content">

                    <div className="message-name">
                      ELVION
                    </div>

                    <div className="loading-bubble">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>

                  </div>

                </div>

              )}

              <div ref={messagesEndRef}></div>

            </div>

          )}

        </section>

        {/* ERROR */}
        {error && (
          <div className="error">
            <strong>Something went wrong</strong>
            <span>{error}</span>

            <button onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}

        {/* INPUT */}
        <div className="input-area">

          <form
            className="input-box"
            onSubmit={handleSubmit}
          >

            <textarea
              value={input}
              disabled={loading}
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  handleSubmit(event);
                }
              }}
              placeholder="Message ELVION..."
              rows="1"
            
              
           />

           <button
  type="button"
  className={`voice-button ${isListening ? "listening" : ""}`}
  onClick={startVoiceInput}
  disabled={loading}
  title="Voice input"
>
  <Mic size={18} />
</button>

            <button
              className="send-button"
              disabled={
                !input.trim() || loading
              }
              type="submit"
            >
              <Send size={18} />
            </button>

          </form>

          <p>
            ELVION can make mistakes. Check important
            information.
          </p>

        </div>

      </main>

    </div>
  );
}

export default App;