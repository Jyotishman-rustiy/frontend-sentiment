"use client"
import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, RefreshCcw, Trash2 } from 'lucide-react'

// --- Types ---
interface AnalysisResult {
  original_text: string;
  cleaned_text: string;
  sentiment: string;
  confidence: string;
  score: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  result?: AnalysisResult; // Only assistant messages have this
}

const Chat = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Namaskar! I am your Assamese Sentiment AI. Enter a movie review, and I will analyze it for you.'
    }
  ]);
  const [loading, setLoading] = useState(false);
  

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    // 1. Add User Message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      
      const response = await fetch('https://backend-sentiment-pxin.onrender.com/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userMessage.content }),
      });
      
      const data: AnalysisResult = await response.json();

      // 3. Add AI Response
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '',
        result: data
      };
      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Error: Could not connect to the backend. Is the Python server running?"
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: '1',
      role: 'assistant',
      content: 'Chat cleared. Ready for new reviews!'
    }]);
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-50 font-sans text-zinc-800">
      
      {/* --- Header --- */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Assamese AI</h1>
            <p className="text-xs text-zinc-500">Hybrid LSTM-CNN Model</p>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
          title="Clear Chat"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </header>

      {/* --- Chat Area --- */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {/* Avatar (Left for AI) */}
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-5 h-5 text-indigo-600" />
              </div>
            )}

            {/* Message Bubble */}
            <div className={`max-w-[80%] sm:max-w-[70%] space-y-2`}>
              
              {msg.role === 'user' ? (
                <div className="bg-indigo-600 text-white px-4 py-3 rounded-2xl rounded-tr-sm shadow-sm">
                  <p className="leading-relaxed">{msg.content}</p>
                </div>
              ) : (
                // AI Response Area
                <div className="space-y-3">
                  {msg.content && (
                    <div className="bg-white border border-zinc-200 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
                       <p>{msg.content}</p>
                    </div>
                  )}

                  {/* If we have a result, show the detailed Analysis Card */}
                  {msg.result && (
                    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                      
                      {/* Sentiment Header */}
                      <div className={`px-4 py-3 border-b flex justify-between items-center ${
                        msg.result.sentiment === 'Positive' 
                          ? 'bg-emerald-50 border-emerald-100' 
                          : 'bg-rose-50 border-rose-100'
                      }`}>
                        <span className={`font-bold flex items-center gap-2 ${
                          msg.result.sentiment === 'Positive' ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                          {msg.result.sentiment === 'Positive' ? '😊 Positive' : '😞 Negative'}
                        </span>
                        <span className="text-xs font-mono bg-white/60 px-2 py-1 rounded">
                          {msg.result.confidence}
                        </span>
                      </div>

                      {/* Details Body */}
                      <div className="p-4 space-y-3 text-sm">
                        <div>
                          <p className="text-zinc-500 text-xs uppercase font-semibold mb-1">Processed Input</p>
                          <p className="text-zinc-700 bg-zinc-50 p-2 rounded border border-zinc-100 font-mono">
                            {msg.result.cleaned_text}
                          </p>
                        </div>
                        <div className="flex justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-100">
                          <span>Raw Score: {msg.result.score.toFixed(4)}</span>
                          <span>Model: LSTM-CNN</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Avatar (Right for User) */}
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-5 h-5 text-zinc-500" />
              </div>
            )}
          </div>
        ))}
        
        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
            </div>
            <div className="bg-white border border-zinc-200 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
              <div className="flex gap-1 h-6 items-center">
                <span className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* --- Input Area --- */}
      <div className="p-4 bg-white border-t border-zinc-200">
        <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-zinc-50 border border-zinc-300 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all shadow-sm">
          <RefreshCcw 
             className="w-5 h-5 text-zinc-400 mb-2 cursor-pointer hover:text-indigo-600 transition-colors" 
             onClick={clearChat}
          />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Send a message (e.g., এই চিনেমাখন বৰ ধুনীয়া)..."
            className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 text-zinc-800 placeholder:text-zinc-400 py-1 px-2"
            rows={1}
            style={{ minHeight: '24px' }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`p-2 rounded-lg mb-0.5 transition-all ${
              input.trim() 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md' 
                : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-center text-xs text-zinc-400 mt-2">
          Assamese Sentiment Analysis Project • Hybrid Deep Learning Model
        </p>
      </div>

    </div>
  )
}

export default Chat