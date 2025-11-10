// src/components/ChatBotModal.jsx
import React, { useState } from "react";

const ChatBotModal = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi 👋 Welcome to our store! How can I assist you today?" }
  ]);
  const [input, setInput] = useState("");

  if (!isOpen) return null;

  // Improved Bot Response Logic
  const getBotResponse = (msg) => {
    msg = msg.toLowerCase();

    // Purchasing
    if (msg.includes("buy") || msg.includes("purchase") || msg.includes("order product"))
      return "You can add items to your cart and proceed to checkout to complete your purchase.";
    if (msg.includes("problem") && msg.includes("purchase"))
      return "Sorry to hear that! Could you please describe the problem you're facing while purchasing?";
    if (msg.includes("stock") || msg.includes("available"))
      return "Let me check the availability for you. Could you share the product name or ID?";

    // Order Management
    if (msg.includes("cancel order") || msg.includes("cancel my order") || msg.includes("cancel"))
      return "Yes, you can cancel your order. Please provide your order ID from the 'My Orders' section.";
    if (msg.includes("track") || msg.includes("status"))
      return "You can track your order status in the 'Track Order' section using your order ID.";

    // Billing & Payment
    if (msg.includes("invoice") || msg.includes("bill"))
      return "Your invoice is available in your order details after purchase.";
    if (msg.includes("payment") || msg.includes("pay"))
      return "We accept credit/debit cards, UPI, net banking, and wallets.";
    if (msg.includes("refund"))
      return "Refunds are initiated within 5–7 business days after order cancellation or return.";

    // Shipping & Delivery
    if (msg.includes("delivery") || msg.includes("shipping"))
      return "Standard delivery takes 3–5 working days. Express delivery options are also available.";
    if (msg.includes("address"))
      return "You can update your delivery address in your profile before placing the order.";

    // Returns & Exchange
    if (msg.includes("return"))
      return "You can return products within 7 days of delivery from the 'My Orders' section.";
    if (msg.includes("exchange"))
      return "Exchanges are allowed for size and color issues within 7 days of delivery.";

    // Help
    if (msg.includes("help") || msg.includes("support") || msg.includes("problem"))
      return "You can reach our support team at support@estore.com or call 1800-123-456.";

    // Default fallback
    return "I can help with purchasing, stock, billing, payments, shipping, returns, or order tracking. Could you specify your query?";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    const botMessage = { sender: "bot", text: getBotResponse(input) };

    setMessages([...messages, userMessage, botMessage]);
    setInput("");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-4 flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-2 mb-2">
          <h2 className="text-lg font-bold">Chat with Us 💬</h2>
          <button onClick={onClose} className="text-red-600 font-bold">X</button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto mb-2 space-y-2 max-h-80">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-2 rounded-lg max-w-[80%] ${
                msg.sender === "user"
                  ? "bg-blue-500 text-white self-end ml-auto"
                  : "bg-gray-200 text-gray-800 self-start"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 border p-2 rounded"
          />
          <button
            onClick={handleSend}
            className="bg-red-600 text-white px-4 rounded hover:bg-red-800"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBotModal;
