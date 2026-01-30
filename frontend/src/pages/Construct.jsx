import React, { useState } from 'react';
import { PenTool, Image as ImageIcon, Code, Sparkles, Loader2 } from 'lucide-react';
import MicroAppContainer from '../components/Runtime/MicroAppContainer';

const Construct = () => {
    const [mode, setMode] = useState('flashcard'); // 'flashcard' | 'microapp'
    const [topic, setTopic] = useState('');
    const [loading, setLoading] = useState(false);

    // Outputs
    const [flashcards, setFlashcards] = useState([]);
    const [appCode, setAppCode] = useState(null);

    const handleGenerate = async () => {
        if (!topic) return;
        setLoading(true);
        setFlashcards([]);
        setAppCode(null);

        try {
            if (mode === 'flashcard') {
                const res = await fetch('/api/generate/flashcards', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic })
                });
                const data = await res.json();
                if (data.cards) setFlashcards(data.cards);
            } else {
                const res = await fetch('/api/generate/microapp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic })
                });
                const data = await res.json();
                if (data.code) setAppCode(data.code);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Edu-Construct Zone</h2>
                <p className="text-gray-500 mt-2">Generate standard storage materials (Flashcards) or interactive runtime widgets.</p>
            </header>

            {/* Controls */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                <div className="flex flex-col md:flex-row gap-6">
                    {/* Mode Selector */}
                    <div className="flex bg-gray-100 p-1 rounded-lg shrink-0 h-12 self-start">
                        <button
                            onClick={() => setMode('flashcard')}
                            className={`flex items-center gap-2 px-4 rounded-md transition-all font-medium ${mode === 'flashcard' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <ImageIcon size={18} />
                            Flashcards (PNG)
                        </button>
                        <button
                            onClick={() => setMode('microapp')}
                            className={`flex items-center gap-2 px-4 rounded-md transition-all font-medium ${mode === 'microapp' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <Code size={18} />
                            Micro-App (JS)
                        </button>
                    </div>

                    {/* Input */}
                    <div className="flex-1 flex gap-2">
                        <input
                            className="flex-1 border border-gray-200 rounded-xl px-4 focus:ring-2 focus:ring-blue-100 outline-none"
                            placeholder={mode === 'flashcard' ? "Topic for flashcards (e.g. Photosynthesis)" : "Describe the app (e.g. Math Quiz)"}
                            value={topic}
                            onChange={e => setTopic(e.target.value)}
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={loading || !topic}
                            className="bg-gray-900 text-white px-6 rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                            Generate
                        </button>
                    </div>
                </div>
            </div>

            {/* Output Area */}
            {mode === 'microapp' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Runtime Enviroment</h3>
                    <MicroAppContainer code={appCode} />
                </div>
            )}

            {mode === 'flashcard' && flashcards.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {flashcards.map((card, idx) => (
                        <div key={idx} className="group perspective-1000">
                            {/* Simple Flip Effect / Show Front first */}
                            <div className="relative aspect-[3/2] rounded-xl overflow-hidden shadow-md border border-gray-200 bg-white hover:shadow-lg transition-shadow">
                                <img
                                    src={`/${card.frontImage}`}
                                    alt="Flashcard Front"
                                    className="w-full h-full object-contain"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-sm">
                                    <p className="font-bold text-lg">Flip to Back</p>
                                </div>
                            </div>
                            <div className="mt-2 text-center text-sm text-gray-400">Card {idx + 1}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Construct;
