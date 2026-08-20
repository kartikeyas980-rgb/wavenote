import { useState, useRef, useEffect } from 'react';
import { getItemsByKey, createItem, KEYS } from '../lib/storage';
import { Send, Sparkles, X, Mic, Trash2 } from 'lucide-react';

export default function AIChatPanel({ projectId, audioFileId, regionId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (projectId) {
      const threads = getItemsByKey(KEYS.CHAT_THREADS).filter(
        t => t.projectId === projectId && t.audioFileId === audioFileId
      );
      if (threads.length > 0) {
        const msgs = getItemsByKey(KEYS.CHAT_MESSAGES).filter(
          m => m.threadId === threads[0].id
        );
        setMessages(msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)));
      }
    }
  }, [projectId, audioFileId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const user = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER));
    const thread = getItemsByKey(KEYS.CHAT_THREADS).find(
      t => t.projectId === projectId && t.audioFileId === audioFileId
    );

    const userMsg = createItem(KEYS.CHAT_MESSAGES, {
      threadId: thread?.id || '',
      role: 'user',
      content: input,
      metadata: JSON.stringify({ regionId }),
    });

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const region = regionId ? getItemsByKey(KEYS.REGIONS).find(r => r.id === regionId) : null;
      const aiResponse = generateAIResponse(input, region);
      const aiMsg = createItem(KEYS.CHAT_MESSAGES, {
        threadId: thread?.id || '',
        role: 'assistant',
        content: aiResponse,
        metadata: null,
      });
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const generateAIResponse = (query, region) => {
    if (query.toLowerCase().includes('label')) {
      return `Based on the audio characteristics, here are my suggestions:\n\n**Suggested Labels:**\n• ${region?.label || 'vocals'} (confidence: 92%)\n• lead (confidence: 88%)\n• main (confidence: 85%)\n\nWould you like me to apply these labels?`;
    }
    if (query.toLowerCase().includes('analyze') || query.toLowerCase().includes('analysis')) {
      return `**Audio Analysis Summary:**\n\n• **Dominant Frequency:** 220Hz (A3)\n• **Energy Distribution:** 15% low, 60% mid, 25% high\n• **Classification:** Harmonic content detected\n• **Confidence:** 91%\n\nThis region appears to contain clear melodic content with strong midrange presence.`;
    }
    return `I can help you with:\n\n• **Labeling regions** - Ask me to suggest labels for selected regions\n• **Analysis** - Request analysis of audio characteristics\n• **Organization** - Help structure your notes and regions\n• **Classification** - Suggest categories for audio segments\n\nWhat would you like to do with ${region ? `the "${region.title}" region` : 'your audio'}?`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-dark-900 border border-dark-800 rounded-2xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="h-12 border-b border-dark-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium">AI Assistant</span>
          {regionId && (
            <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">
              Region selected
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-dark-800 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === 'user'
                  ? 'bg-accent text-white'
                  : 'bg-dark-800 text-dark-100'
              }`}
            >
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              <p className="text-[10px] mt-1.5 opacity-50">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-dark-800 rounded-2xl px-4 py-3 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-dark-500 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-dark-500 rounded-full animate-bounce [animation-delay:0.15s]" />
              <span className="w-1.5 h-1.5 bg-dark-500 rounded-full animate-bounce [animation-delay:0.3s]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-dark-800">
        <div className="flex items-center gap-2 bg-dark-800 rounded-xl px-3 py-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={regionId ? 'Ask about this region...' : 'Ask me anything...'}
            className="flex-1 bg-transparent text-sm text-dark-100 placeholder-dark-500 outline-none"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-1.5 bg-accent hover:bg-accent-dark disabled:opacity-50 disabled:hover:bg-accent rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-dark-600 mt-2 text-center">
          AI suggestions are demo simulations. Ready for real AI integration.
        </p>
      </div>
    </div>
  );
}
