import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import "./chat.css";

const socket = io(
  import.meta.env.VITE_SOCKET_URL || window.location.origin.replace("5173", "3001")
);

export default function Chat() {
  const { roomId } = useParams();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesRef = useRef(null);

  useEffect(() => {
    socket.emit("join-room", roomId);

    socket.on("receive-message", (msg) => {
      setMessages((prev) => [...prev, { text: msg, self: false }]);
    });

    return () => socket.off("receive-message");
  }, [roomId]);

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("send-message", { roomId, message });
    setMessages((prev) => [...prev, { text: message, self: true }]);
    setMessage("");
  };

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div className="avatar">💬</div>
        <div>
          <div className="title">{roomId}</div>
          <div className="status">online</div>
        </div>
      </header>

      {/* MESSAGES */}
      <main className="messages" ref={messagesRef}>
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.self ? "me" : "them"}`}>
            {m.text}
          </div>
        ))}
      </main>

      {/* INPUT */}
      <footer className="input-bar">
        <input
          value={message}
          placeholder="Type a message"
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>➤</button>
      </footer>
    </div>
  );
}
