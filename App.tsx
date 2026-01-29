
import React, { useState, useEffect, useRef } from 'react';
import { Interaction, PushbackMode, ReflectionType, Message } from './types';
import { MODES, REFLECTION_OPTIONS } from './constants';
import { getChatResponse } from './services/geminiService';
import Sidebar from './components/Sidebar';
import ConfidenceSlider from './components/ConfidenceSlider';

const App: React.FC = () => {
  const [history, setHistory] = useState<Interaction[]>([]);
  const [currentThought, setCurrentThought] = useState('');
  const [selectedMode, setSelectedMode] = useState<PushbackMode>(PushbackMode.LOGICAL);
  const [confidence, setConfidence] = useState(70);
  const [loading, setLoading] = useState(false);
  const [activeInteraction, setActiveInteraction] = useState<Interaction | null>(null);
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionType, setReflectionType] = useState<ReflectionType | null>(null);
  const [replyText, setReplyText] = useState('');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('friction_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const migrated = parsed.map((item: any) => ({
          ...item,
          initialThought: item.initialThought || item.thought,
          messages: item.messages || [
            { role: 'user', content: item.thought || item.initialThought, timestamp: item.timestamp },
            { role: 'model', content: item.response, timestamp: item.timestamp + 1000 }
          ]
        }));
        setHistory(migrated);
      } catch (e) { console.error("History load error", e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('friction_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeInteraction?.messages, loading]);

  const handleSubmitInitial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentThought.trim() || loading) return;

    setLoading(true);
    const initialUserMessage: Message = { role: 'user', content: currentThought, timestamp: Date.now() };

    try {
      const responseText = await getChatResponse(selectedMode, confidence, [initialUserMessage], history);
      const frictionMessage: Message = { role: 'model', content: responseText, timestamp: Date.now() };
      const newInteraction: Interaction = {
        id: Math.random().toString(36).substring(7),
        timestamp: Date.now(),
        initialThought: currentThought,
        confidence,
        mode: selectedMode,
        messages: [initialUserMessage, frictionMessage],
      };
      setHistory(prev => [...prev, newInteraction]);
      setActiveInteraction(newInteraction);
      setCurrentThought('');
    } catch (err) { alert("Analysis failed."); } finally { setLoading(false); }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || loading || !activeInteraction) return;
    const userMsg: Message = { role: 'user', content: replyText, timestamp: Date.now() };
    const updatedMessages = [...activeInteraction.messages, userMsg];
    const updatedInteraction = { ...activeInteraction, messages: updatedMessages };
    setActiveInteraction(updatedInteraction);
    setReplyText('');
    setLoading(true);
    try {
      const responseText = await getChatResponse(activeInteraction.mode, activeInteraction.confidence, updatedMessages, history);
      const modelMsg: Message = { role: 'model', content: responseText, timestamp: Date.now() };
      const finalInteraction = { ...updatedInteraction, messages: [...updatedMessages, modelMsg] };
      setHistory(prev => prev.map(h => h.id === activeInteraction.id ? finalInteraction : h));
      setActiveInteraction(finalInteraction);
    } catch (err) { alert("Dialogue interrupted."); } finally { setLoading(false); }
  };

  const handleReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInteraction || !reflectionType) return;
    const updated = history.map(h => h.id === activeInteraction.id ? { ...h, reflection: { type: reflectionType, comment: reflectionText } } : h);
    setHistory(updated);
    setActiveInteraction(null);
    setReflectionType(null);
    setReflectionText('');
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white selection:bg-white selection:text-black font-sans">
      {/* Dynamic Background Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-red-600/5 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-white/5 blur-[150px] rounded-full"></div>
      </div>

      <Sidebar history={history} onSelect={setActiveInteraction} activeId={activeInteraction?.id} />

      <main className="flex-1 flex flex-col relative overflow-hidden z-10">
        {/* Navigation Bar */}
        <nav className="absolute top-0 w-full h-32 flex items-center justify-between px-16 z-50">
          <div className="flex items-center gap-16">
            <h1 className="heading-bold text-3xl tracking-tighter leading-none cursor-pointer group flex items-center gap-2" onClick={() => setActiveInteraction(null)}>
              FRICTION<span className="text-red-600 group-hover:scale-125 transition-transform duration-500">.</span>
            </h1>
            <div className="hidden lg:flex gap-10 text-[9px] uppercase font-bold tracking-[0.5em] text-zinc-500">
              <span className="hover:text-white transition-all cursor-pointer relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1px] after:bg-white after:transition-all hover:after:w-full">Cognitive</span>
              <span className="hover:text-white transition-all cursor-pointer relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1px] after:bg-white after:transition-all hover:after:w-full">Method</span>
              <span className="hover:text-white transition-all cursor-pointer relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1px] after:bg-white after:transition-all hover:after:w-full">Archive</span>
            </div>
          </div>
          <button 
            onClick={() => setActiveInteraction(null)} 
            className="group flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-400 hover:text-white transition-all"
          >
            <span className="w-8 h-8 flex items-center justify-center border border-white/10 rounded-full group-hover:border-white/40 transition-all">+</span>
            New Session
          </button>
        </nav>

        <div className="flex-1 overflow-y-auto custom-scrollbar pt-40 pb-48 px-8 md:px-24">
          <div className="max-w-6xl mx-auto h-full">
            {!activeInteraction ? (
              <div className="flex flex-col gap-48 py-12 animate-fade-in">
                
                {/* SECTION 01: INPUT */}
                <section className="relative space-y-16">
                  <div className="absolute -left-12 top-2 text-[10px] mono text-zinc-800 font-bold opacity-50">.01</div>
                  <div className="space-y-6">
                    <h2 className="text-[10px] uppercase font-black tracking-[0.6em] text-zinc-600">The Raw Assertion</h2>
                    <div className="relative group">
                      <textarea
                        value={currentThought}
                        onChange={(e) => setCurrentThought(e.target.value)}
                        placeholder="I THINK THAT..."
                        className="w-full bg-transparent border-none focus:ring-0 heading-bold text-6xl md:text-9xl p-0 resize-none h-64 placeholder:text-zinc-900 leading-[0.85] uppercase transition-all"
                      />
                      <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-red-600 group-focus-within:w-full transition-all duration-1000"></div>
                    </div>
                  </div>
                </section>

                {/* SECTION 02: MODES */}
                <section className="relative space-y-16">
                   <div className="absolute -left-12 top-2 text-[10px] mono text-zinc-800 font-bold opacity-50">.02</div>
                   <div className="space-y-10">
                     <h2 className="text-[10px] uppercase font-black tracking-[0.6em] text-zinc-600">System Parameters</h2>
                     <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                        {MODES.map(m => (
                          <button 
                            key={m.id} 
                            onClick={() => setSelectedMode(m.id)}
                            className={`p-12 text-left transition-all duration-700 relative overflow-hidden group border ${
                                selectedMode === m.id 
                                ? 'bg-white text-black border-white shadow-[0_40px_80px_rgba(255,255,255,0.1)]' 
                                : 'bg-white/[0.02] border-white/5 text-zinc-500 hover:border-white/20'
                            }`}
                          >
                            <div className="text-3xl mb-6 transform group-hover:scale-110 transition-transform duration-500">{m.icon}</div>
                            <div className="text-[11px] font-black uppercase tracking-[0.3em] mb-3">{m.label}</div>
                            <div className={`text-[10px] leading-relaxed font-medium transition-opacity ${selectedMode === m.id ? 'opacity-70' : 'opacity-40 group-hover:opacity-60'}`}>
                              {m.description}
                            </div>
                            {selectedMode === m.id && (
                                <div className="absolute top-4 right-4 w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse"></div>
                            )}
                          </button>
                        ))}
                     </div>
                   </div>
                </section>

                {/* SECTION 03: CERTAINTY */}
                <section className="relative space-y-16 pb-32">
                  <div className="absolute -left-12 top-2 text-[10px] mono text-zinc-800 font-bold opacity-50">.03</div>
                  <div className="depth-card p-12 md:p-20 rounded-sm border border-white/5">
                    <ConfidenceSlider value={confidence} onChange={setConfidence} />
                  </div>
                  
                  <div className="pt-12">
                    <button 
                        onClick={handleSubmitInitial}
                        disabled={!currentThought.trim() || loading}
                        className="relative w-full h-32 overflow-hidden group disabled:opacity-5 transition-all"
                    >
                        <div className="absolute inset-0 bg-white transition-transform duration-700 transform group-hover:scale-y-95 group-active:scale-95"></div>
                        <div className="relative h-full flex items-center justify-center">
                            <span className="text-black heading-bold text-3xl uppercase tracking-[0.5em] group-hover:tracking-[0.6em] transition-all duration-700">
                                {loading ? 'CALCULATING...' : 'INITIATE CONFLICT'}
                            </span>
                        </div>
                    </button>
                  </div>
                </section>

              </div>
            ) : (
              /* CHAT VIEW - High Depth */
              <div className="flex flex-col gap-32 py-12 animate-fade-in">
                {/* Session Context Header */}
                <div className="space-y-6 pb-20 border-b border-white/5 relative">
                  <div className="flex justify-between items-start">
                    <div className="space-y-4 max-w-4xl">
                        <div className="text-[10px] uppercase font-black tracking-[0.6em] text-zinc-600">Cognitive Origin</div>
                        <h1 className="heading-bold text-5xl md:text-7xl uppercase leading-none text-white/90">
                            "{activeInteraction.initialThought}"
                        </h1>
                    </div>
                    <div className="text-right space-y-2">
                        <div className="text-[10px] uppercase font-black tracking-[0.3em] text-red-600">Mode: {activeInteraction.mode}</div>
                        <div className="text-[10px] uppercase font-black tracking-[0.3em] text-zinc-700">Confidence: {activeInteraction.confidence}%</div>
                    </div>
                  </div>
                </div>

                {/* Interactive Log */}
                <div className="flex flex-col gap-24">
                  {activeInteraction.messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                      <div className={`max-w-4xl w-full ${msg.role === 'user' ? 'md:pl-32' : 'md:pr-32'}`}>
                        <div className={`flex items-baseline gap-4 mb-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className="text-[10px] uppercase font-black tracking-[0.4em] text-zinc-700">
                                {msg.role === 'user' ? 'Subjective Assertion' : 'Objective Objection'}
                            </div>
                            <div className="flex-1 h-[1px] bg-zinc-900"></div>
                        </div>
                        
                        <div className={`p-12 md:p-16 relative overflow-hidden transition-all duration-700 ${
                            msg.role === 'model' 
                            ? 'depth-card border border-white/10 shadow-2xl backdrop-blur-3xl' 
                            : 'bg-transparent border-l border-zinc-800'
                        }`}>
                          {msg.role === 'model' && (
                             <div className="absolute top-0 left-0 w-[2px] h-full bg-red-600/40"></div>
                          )}
                          <div className={`text-xl md:text-2xl leading-relaxed font-medium ${msg.role === 'user' ? 'text-zinc-400 italic' : 'text-zinc-200'} whitespace-pre-wrap`}>
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {loading && (
                    <div className="flex justify-start animate-fade-in">
                        <div className="depth-card p-12 w-64 border border-white/5 flex gap-2 items-center justify-center">
                            <div className="w-1 h-1 bg-white rounded-full animate-ping"></div>
                            <div className="w-1 h-1 bg-white rounded-full animate-ping [animation-delay:0.2s]"></div>
                            <div className="w-1 h-1 bg-white rounded-full animate-ping [animation-delay:0.4s]"></div>
                        </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Dock - Elevated Bottom Bar */}
        {activeInteraction && !activeInteraction.reflection && (
          <div className="absolute bottom-16 inset-x-8 md:inset-x-24 z-50">
            <div className="max-w-6xl mx-auto flex gap-6">
              <div className="flex-1 bg-black/60 backdrop-blur-3xl border border-white/10 p-1.5 h-24 flex items-center shadow-2xl rounded-sm">
                <form onSubmit={handleSendReply} className="flex-1 flex items-center h-full">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="ENTER DEFENSE OR CONCESSION..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-[11px] font-bold uppercase tracking-[0.4em] px-12 text-white placeholder:text-zinc-800"
                    autoFocus
                  />
                  <button type="submit" disabled={!replyText.trim() || loading} className="h-full px-16 bg-white text-black font-black uppercase text-[10px] tracking-[0.4em] hover:bg-zinc-200 transition-all disabled:opacity-10 rounded-sm">
                    REPLY
                  </button>
                </form>
              </div>
              <button 
                onClick={() => setReflectionType('EXPOSED')} 
                className="w-24 bg-[#0d0d0d] border border-white/10 text-white flex items-center justify-center hover:bg-red-600 hover:border-red-600 transition-all group rounded-sm shadow-xl"
                title="End & Reflect"
              >
                <div className="flex flex-col items-center gap-1 group-hover:scale-110 transition-transform">
                    <span className="text-[10px] font-black uppercase tracking-widest">End</span>
                    <span className="text-lg leading-none">×</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Reflection System - Full Screen Depth */}
        {reflectionType && !activeInteraction?.reflection && (
          <div className="fixed inset-0 bg-[#050505]/95 backdrop-blur-2xl z-[100] flex items-center justify-center p-8 animate-fade-in">
             <div className="max-w-3xl w-full space-y-32 text-center">
                <div className="space-y-6">
                   <h2 className="text-[10px] uppercase font-black tracking-[1em] text-zinc-700">System Log Summary</h2>
                   <h1 className="heading-bold text-6xl md:text-8xl uppercase italic tracking-tighter text-white">CONCLUDED.</h1>
                </div>

                <div className="space-y-16">
                   <div className="grid grid-cols-2 gap-[1px] bg-white/5 border border-white/5 p-[1px]">
                      {REFLECTION_OPTIONS.map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => setReflectionType(opt.id as ReflectionType)}
                          className={`p-16 text-center transition-all duration-700 ${reflectionType === opt.id ? 'bg-white text-black scale-[1.02] z-10 shadow-2xl' : 'bg-black text-zinc-600 hover:text-white hover:bg-white/5'}`}
                        >
                          <div className="text-[10px] font-black uppercase tracking-[0.3em]">{opt.label}</div>
                        </button>
                      ))}
                   </div>

                   <div className="relative group">
                    <textarea
                        value={reflectionText}
                        onChange={(e) => setReflectionText(e.target.value)}
                        placeholder="ENTER FINAL COGNITIVE TAKEAWAY..."
                        className="w-full bg-transparent border-b border-zinc-800 text-2xl font-bold uppercase tracking-widest p-12 text-center focus:border-white outline-none transition-all placeholder:text-zinc-900"
                    />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-red-600 group-focus-within:w-full transition-all duration-700"></div>
                   </div>
                </div>

                <div className="flex justify-center items-center gap-16">
                   <button onClick={() => setReflectionType(null)} className="text-[10px] font-black uppercase tracking-[0.6em] text-zinc-700 hover:text-white transition-all">Abort</button>
                   <button onClick={handleReflectionSubmit} className="heading-bold text-2xl uppercase tracking-[0.4em] bg-white text-black px-20 py-8 hover:bg-zinc-200 transition-all shadow-2xl">COMMIT LOG</button>
                </div>
             </div>
          </div>
        )}

        {/* Global Metadata Footer */}
        <div className="absolute right-12 bottom-12 flex flex-col items-end gap-12 pointer-events-none opacity-20 group">
          <div className="[writing-mode:vertical-lr] text-[9px] uppercase font-black tracking-[0.8em] text-zinc-500">
            FRICTION — ENGINE.v2
          </div>
          <div className="w-[1px] h-24 bg-zinc-800"></div>
          <div className="text-[10px] mono text-zinc-700">.04_SCROLL</div>
        </div>
      </main>
    </div>
  );
};

export default App;
