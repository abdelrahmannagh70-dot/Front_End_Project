import { useState } from "react";

function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          bottom: "25px",
          right: "25px",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          background: "#2563eb",
          color: "white",
          border: "none",
          fontSize: "25px",
          cursor: "pointer",
          zIndex: 1000,
        }}
      >
        💬
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "100px",
            right: "25px",
            width: "380px",
            height: "550px",
            background: "white",
            borderRadius: "15px",
            overflow: "hidden",
            boxShadow: "0 5px 25px rgba(0,0,0,0.2)",
            zIndex: 1000,
          }}
        >
          <iframe
            src="http://127.0.0.1:7865"
            title="University Chatbot"
            width="100%"
            height="100%"
            style={{ border: "none" }}
          />
        </div>
      )}
    </div>
  );
}

export default ChatbotWidget;