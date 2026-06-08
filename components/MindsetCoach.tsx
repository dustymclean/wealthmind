import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { chatWithFinancialTherapist } from '../services/gemini';

const MindsetCoach: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: "Hello. I know financial pressure can feel heavy. I'm here to help you process that stress and find clarity. What's weighing on your mind today?", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Format history for the API
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const responseText = await chatWithFinancialTherapist(history, input);
      const modelMsg: ChatMessage = { role: 'model', content: responseText, timestamp: Date.now() };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-deep-800 rounded-xl border border-gray-200 dark:border-deep-700 overflow-hidden shadow-lg dark:shadow-none transition-colors duration-300">
      <div className="p-4 border-b border-gray-200 dark:border-deep-700 bg-gray-50 dark:bg-deep-900/50">
        <h2 className="text-xl font-semibold text-wealth-600 dark:text-wealth-300 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
          Mindset & Clarity Coach
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Alleviate stress. Clear your mind. Focus on abundance.</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-wealth-600 text-white rounded-br-none' 
                : 'bg-gray-100 dark:bg-deep-700 text-gray-800 dark:text-gray-200 rounded-bl-none border border-gray-200 dark:border-deep-600'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-deep-700 text-gray-500 dark:text-gray-400 p-3 rounded-2xl rounded-bl-none text-sm italic animate-pulse border border-gray-200 dark:border-deep-600">
              Thinking gently...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 bg-gray-50 dark:bg-deep-900/50 border-t border-gray-200 dark:border-deep-700">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Tell me about your financial stress..."
            className="flex-1 bg-white dark:bg-deep-900 border border-gray-300 dark:border-deep-700 text-gray-900 dark:text-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:border-wealth-500 transition-colors placeholder-gray-400 dark:placeholder-gray-600"
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="bg-wealth-600 hover:bg-wealth-500 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default MindsetCoach;