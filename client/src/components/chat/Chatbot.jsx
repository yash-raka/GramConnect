/**
 * ============================================================================
 * FILE: client/src/components/chat/Chatbot.jsx
 * PURPOSE: Floating Citizen AI Assistant powered by MongoDB & AWS Bedrock.
 * ============================================================================
 */

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, User, Bot } from 'lucide-react';
import {
  CATEGORY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
} from '../../constants/ticketConstants.js';
import { queryChatbot } from '../../services/ticketService.js';

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Hello! 👋 Enter your Phone Number or Ticket ID to check live status from MongoDB, or ask me about OTP Satisfaction Lock!',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), text: userText, sender: 'user', timestamp: new Date() },
    ]);
    setInputValue('');
    setIsLoading(true);

    try {
      const data = await queryChatbot(userText);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: data.reply,
          sender: 'bot',
          timestamp: new Date(),
          tickets: data.tickets || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: 'Sorry, I could not reach the GramConnect server. Please ensure the backend is running.',
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 transition-all hover:scale-110 z-50"
          aria-label="Open chatbot"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[560px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200">
          <div className="bg-green-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-white rounded-full p-2">
                <Bot className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold">GramConnect AI Assistant</h3>
                <p className="text-xs text-green-100">MongoDB + AWS Bedrock Lookup</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-green-700 p-2 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div key={message.id}>
                <div
                  className={`flex ${
                    message.sender === 'user' ? 'justify-end' : 'justify-start'
                  } mb-2`}
                >
                  <div
                    className={`max-w-[82%] rounded-xl p-3 text-sm ${
                      message.sender === 'user'
                        ? 'bg-green-600 text-white'
                        : 'bg-white text-gray-800 border border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {message.sender === 'bot' && <Bot className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                      <p>{message.text}</p>
                      {message.sender === 'user' && <User className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                    </div>
                  </div>
                </div>

                {message.tickets && message.tickets.length > 0 && (
                  <div className="space-y-2 mb-2">
                    {message.tickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm text-xs"
                      >
                        <div className="flex items-start justify-between mb-1">
                          <h4 className="font-semibold text-gray-800">{ticket.title}</h4>
                          <span
                            className={`px-2 py-0.5 rounded-full font-medium ${
                              STATUS_COLORS[ticket.status] || STATUS_COLORS.pending
                            }`}
                          >
                            {STATUS_LABELS[ticket.status] || 'Pending'}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-1">{ticket.description}</p>
                        <p className="text-gray-500">
                          <strong>Category:</strong> {CATEGORY_LABELS[ticket.category] || 'Other'}
                        </p>
                        <p className="text-gray-500">
                          <strong>Location:</strong> {ticket.location}
                        </p>
                        <p className="text-gray-400 font-mono mt-1">ID: {ticket.id}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-gray-200 bg-white rounded-b-2xl flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Enter Phone, Ticket ID, or question..."
              className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !inputValue.trim()}
              className="rounded-xl bg-green-600 p-2.5 text-white hover:bg-green-700 disabled:bg-gray-300"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
