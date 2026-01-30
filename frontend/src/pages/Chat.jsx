import React, { useState } from 'react';
import { Send, User, Bot, Sparkles } from 'lucide-react';

const Chat = () => {
    const [input, setInput] = useState('');
    const [history, setHistory] = useState([
        { role: 'model', parts: [{ text: "Hello! I'm Chiteki. Upload a document, and ask me anything about it." }] }
    ]);
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', parts: [{ text: input }] };
        setHistory(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: input,
                    history: history.map(h => ({ role: h.role, parts: h.parts })) // cleanup for API if needed
                })
            });
            const data = await res.json();

            const botMsg = { role: 'model', parts: [{ text: data.answer }] };
            setHistory(prev => [...prev, botMsg]);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <header className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <Sparkles className="text-purple-600" size={20} />
                <h2 className="font-bold text-gray-800">RAG Assistant</h2>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {history.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return (
                        <div key={idx} className={`flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-blue-600 text-white' : 'bg-purple-100 text-purple-600'}`}>
                                {isUser ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`max-w-[70%] p-4 rounded-2xl ${isUser
                                    ? 'bg-blue-600 text-white rounded-tr-none'
                                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
                                }`}>
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.parts[0].text}</p>
                            </div>
                        </div>
                    );
                })}
                {loading && (
                    <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                            <Bot size={16} />
                        </div>
                        <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100">
                <div className="flex bg-gray-100 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <input
                        className="flex-1 bg-transparent border-none outline-none px-4 text-gray-700"
                        placeholder="Ask about your documents..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                    />
                    <button
                        onClick={handleSend}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chat;
