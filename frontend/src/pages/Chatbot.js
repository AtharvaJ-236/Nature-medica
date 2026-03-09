import React, { useState, useEffect, useRef } from "react";
import "./Chatbot.css"; // External CSS

function ChatCard({ user, message, isLoading }) {
  if (isLoading) {
    return (
      <div className="chat-card bot-card loading-indicator">
        <p>Bot is typing...</p>
      </div>
    );
  }

  const createMarkup = () => ({ __html: message.replace(/\n/g, "<br />") });

  return (
    <div className={`chat-card ${user ? "user-card" : "bot-card"}`}>
      <p dangerouslySetInnerHTML={createMarkup()} />
    </div>
  );
}

function Chatbot() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      user: false,
      message: "Hello! I'm your NatureMedica herbal assistant. How can I help you today?"
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { user: true, message: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/naturemedica-bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
      });

      const data = await response.json();

      if (data.reply) {
        setMessages(prev => [...prev, { user: false, message: data.reply }]);
      } else if (data.error) {
        setMessages(prev => [
          ...prev,
          { user: false, message: `Error: ${data.error}` }
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { user: false, message: "Error connecting to the server. Please try again." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="Chatbot">
      <header className="bot-header">
        <h2 className="heading">NatureMedica Herbal ChatBot</h2>
      </header>

      <div className="chat-container" ref={chatContainerRef}>
        {messages.map((m, idx) => (
          <ChatCard key={idx} user={m.user} message={m.message} />
        ))}
        {isLoading && <ChatCard isLoading={true} />}
      </div>

      <div className="input-container">
        <input
          type="text"
          value={input}
          placeholder="Ask about herbs, remedies, or natural medicine..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          disabled={isLoading}
        />
        <button className="send-btn" onClick={handleSend} disabled={isLoading}>
          Send
        </button>
      </div>
    </div>
  );
}

export default Chatbot;
