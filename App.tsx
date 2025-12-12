import React, { useState, useRef, useEffect, useCallback } from 'react';
import CameraView from './components/CameraView';
import SOSOverlay from './components/SOSOverlay';
import LearningMode from './components/LearningMode';
import { AppMode, DetectedGesture, ChatMessage, SignDefinition, Language } from './types';
import { signs, getSignForText } from './data/signData';
import { Mic, Send, Menu, ShieldAlert, MessageSquare, Hand, BookOpen, BrainCircuit, X, Lightbulb, Languages, Check, MicOff, Volume2 } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    interpreter: "Interpreter",
    dialogue: "Dialogue",
    learning: "Learning",
    sosMode: "SOS MODE",
    aiTranslating: "AI LIVE TRANSLATION",
    confidence: "CONFIDENCE SCORE",
    conversation: "Conversation",
    typePlaceholder: "Type or speak to translate...",
    detectedSign: "Detected Sign",
    waiting: "Waiting for sign...",
    signAssistant: "Sign Hint",
    voice: "Voice",
    listening: "Listening...",
    systemWelcome: "Dialogue Mode: Speak or type a word (e.g., 'Hello') to see its sign language translation.",
    noSignFound: "I don't have a sign for that yet. Try 'Hello', 'Help', or 'Eat'."
  },
  hi: {
    interpreter: "अनुवादक",
    dialogue: "बातचीत",
    learning: "सीखें",
    sosMode: "आपातकालीन",
    aiTranslating: "एआई लाइव अनुवाद",
    confidence: "विश्वास स्कोर",
    conversation: "वार्तालाप",
    typePlaceholder: "अनुवाद करने के लिए लिखें या बोलें...",
    detectedSign: "पहचाना गया संकेत",
    waiting: "संकेत की प्रतीक्षा...",
    signAssistant: "संकेत सुझाव",
    voice: "आवाज़",
    listening: "सुन रहा हूँ...",
    systemWelcome: "संवाद मोड: किसी शब्द का संकेत देखने के लिए उसे लिखें या बोलें (जैसे 'नमस्ते')।",
    noSignFound: "मेरे पास अभी इसका संकेत नहीं है। 'नमस्ते', 'मदद', या 'खाना' आज़माएं।"
  }
};

export default function App() {
  const [language, setLanguage] = useState<Language | null>(null);
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.INTERPRETER);
  const [sosActive, setSosActive] = useState(false);
  const [detectedText, setDetectedText] = useState<string>("Waiting for sign...");
  const [confidence, setConfidence] = useState<number>(0);
  
  // SOS Logic
  const sosCounterRef = useRef<number>(0);
  const lastSosTimeRef = useRef<number>(0);
  
  // Dialogue State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [suggestedSign, setSuggestedSign] = useState<SignDefinition | null>(null);
  const [isListening, setIsListening] = useState(false);

  const t = language ? TRANSLATIONS[language] : TRANSLATIONS['en'];

  // Initialize messages when language changes
  useEffect(() => {
    if (language) {
      setDetectedText(t.waiting);
      setMessages([
        { 
          id: '1', 
          sender: 'system', 
          text: t.systemWelcome,
          timestamp: new Date() 
        }
      ]);
    }
  }, [language, t.systemWelcome, t.waiting]);

  // Smart Suggestion Logic (While typing)
  useEffect(() => {
    if (activeMode === AppMode.DIALOGUE && inputText) {
      const match = getSignForText(inputText);
      setSuggestedSign(match || null);
    } else {
      setSuggestedSign(null);
    }
  }, [inputText, activeMode]);

  // Helper to get display name based on language
  const getDisplayName = useCallback((englishKey: string) => {
    if (!language || language === 'en') return englishKey;
    const sign = signs.find(s => s.name === englishKey);
    return sign ? sign.name_hi : englishKey;
  }, [language]);

  // Handle Detection
  const handleGesture = useCallback((gesture: DetectedGesture) => {
    // 1. SOS Detection Logic (3 seconds persistence)
    if (gesture.name === 'SOS') {
      const now = Date.now();
      if (now - lastSosTimeRef.current < 200) { 
        sosCounterRef.current += (now - lastSosTimeRef.current);
      } else {
        sosCounterRef.current = 0; 
      }
      lastSosTimeRef.current = now;

      if (sosCounterRef.current > 3000 && !sosActive) {
        setSosActive(true);
        sosCounterRef.current = 0;
      }
    } else {
      sosCounterRef.current = 0;
    }

    // 2. Normal Interpretation
    if (gesture.confidence > 0.6) {
      setDetectedText(getDisplayName(gesture.name));
      setConfidence(gesture.confidence);
    }
  }, [sosActive, getDisplayName]);

  // SPEECH RECOGNITION HANDLER
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser. Please use Chrome.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
      setIsListening(false);
      // Optional: Auto-send after voice
      // handleSendMessage(transcript); 
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSendMessage = (textOverride?: string) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;

    // 1. Add User Message
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setSuggestedSign(null); 
    
    // 2. TEXT-TO-SIGN LOGIC
    // Find a sign that matches the text
    const matchedSign = getSignForText(textToSend);

    setTimeout(() => {
        if (matchedSign) {
            // Found a sign: Show the card
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: 'system',
                text: language === 'en' 
                    ? `Here is the sign for "${matchedSign.name}":` 
                    : `यहाँ "${matchedSign.name_hi}" के लिए संकेत है:`,
                timestamp: new Date(),
                signData: matchedSign // Attach the full sign object
            }]);
        } else {
            // No sign found
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: 'system',
                text: t.noSignFound,
                timestamp: new Date()
            }]);
        }
    }, 600);
  };

  // LANGUAGE SELECTION SCREEN
  if (!language) {
    return (
      <div className="flex flex-col h-screen w-full bg-slate-900 items-center justify-center p-6 relative overflow-hidden font-inter">
        {/* Background Accents */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[100px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-green-600/20 blur-[100px] rounded-full"></div>
        </div>

        <div className="z-10 text-center max-w-md w-full">
           <div className="flex justify-center mb-6">
              <div className="bg-green-500/10 p-4 rounded-2xl border border-green-500/30 neon-border">
                <BrainCircuit className="text-green-400" size={48} />
              </div>
           </div>
           <h1 className="text-4xl font-black text-white mb-2">Sign<span className="text-green-400 neon-text">Sense</span></h1>
           <p className="text-slate-400 mb-10">Select your preferred language / अपनी भाषा चुनें</p>

           <div className="space-y-4">
              <button 
                onClick={() => setLanguage('en')}
                className="w-full group relative bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-green-400 p-6 rounded-2xl transition-all duration-300 flex items-center justify-between"
              >
                 <div className="flex items-center gap-4">
                    <div className="bg-blue-500/20 p-3 rounded-full text-blue-400 group-hover:bg-green-500/20 group-hover:text-green-400 transition-colors">
                      <Languages size={24} />
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold text-white group-hover:text-green-400 transition-colors">English</h3>
                       <p className="text-sm text-slate-400">Continue in English</p>
                    </div>
                 </div>
                 <div className="opacity-0 group-hover:opacity-100 transition-opacity text-green-400">
                    <Check size={24} />
                 </div>
              </button>

              <button 
                onClick={() => setLanguage('hi')}
                className="w-full group relative bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-orange-400 p-6 rounded-2xl transition-all duration-300 flex items-center justify-between"
              >
                 <div className="flex items-center gap-4">
                    <div className="bg-orange-500/20 p-3 rounded-full text-orange-400 group-hover:bg-orange-500/20 group-hover:text-orange-400 transition-colors">
                      <span className="text-xl font-bold">अ</span>
                    </div>
                    <div className="text-left">
                       <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">हिन्दी</h3>
                       <p className="text-sm text-slate-400">हिंदी में जारी रखें</p>
                    </div>
                 </div>
                 <div className="opacity-0 group-hover:opacity-100 transition-opacity text-orange-400">
                    <Check size={24} />
                 </div>
              </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-full bg-slate-900 text-slate-100 overflow-hidden font-inter">
      {/* SOS Modal */}
      <SOSOverlay isVisible={sosActive} onClose={() => { setSosActive(false); sosCounterRef.current = 0; }} language={language} />

      {/* Header */}
      <header className="flex-none flex items-center justify-between px-6 py-4 bg-slate-900/90 backdrop-blur border-b border-slate-800 z-30">
        <div className="flex items-center gap-3">
          <div className="bg-green-500/10 p-2 rounded-lg border border-green-500/30 neon-border">
            <BrainCircuit className="text-green-400" size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white hidden sm:block">
            Sign<span className="text-green-400 neon-text">Sense</span>
          </h1>
        </div>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex bg-slate-800/50 rounded-xl p-1 border border-slate-700/50">
           <button 
              onClick={() => setActiveMode(AppMode.INTERPRETER)}
              className={`px-6 py-2 rounded-lg transition-all font-medium text-sm flex items-center gap-2 ${activeMode === AppMode.INTERPRETER ? 'bg-green-500 text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
              <Hand size={16} /> {t.interpreter}
           </button>
           <button 
              onClick={() => setActiveMode(AppMode.DIALOGUE)}
              className={`px-6 py-2 rounded-lg transition-all font-medium text-sm flex items-center gap-2 ${activeMode === AppMode.DIALOGUE ? 'bg-blue-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
              <MessageSquare size={16} /> {t.dialogue}
           </button>
           <button 
              onClick={() => setActiveMode(AppMode.LEARNING)}
              className={`px-6 py-2 rounded-lg transition-all font-medium text-sm flex items-center gap-2 ${activeMode === AppMode.LEARNING ? 'bg-purple-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
              <BookOpen size={16} /> {t.learning}
           </button>
        </div>

        <div className="flex items-center gap-2">
            <button
                onClick={() => setLanguage(null)}
                className="mr-2 text-slate-400 hover:text-white text-xs font-mono border border-slate-700 rounded px-2 py-1"
            >
                {language === 'en' ? 'EN' : 'HI'}
            </button>
            <button 
            onClick={() => setSosActive(true)}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-lg border border-red-500/30 transition-colors flex items-center gap-2 font-bold text-sm"
            >
            <ShieldAlert size={18} />
            {t.sosMode}
            </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        
        {/* MODE 1: INTERPRETER (Full Screen Camera) */}
        {activeMode === AppMode.INTERPRETER && (
          <div className="w-full h-full relative p-4 bg-slate-900">
            <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-800 relative">
               <CameraView 
                  onGestureDetected={handleGesture} 
                  isActive={!sosActive} 
                  mode={activeMode}
               />
               <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-8 pt-32">
                 <div className="flex items-end justify-between max-w-5xl mx-auto w-full">
                    <div>
                        <p className="text-green-400 text-sm font-mono mb-2 animate-pulse flex items-center gap-2">
                           <span className="w-2 h-2 bg-green-400 rounded-full"></span> 
                           {t.aiTranslating}
                        </p>
                        <h2 className="text-6xl md:text-8xl font-black text-white tracking-wide neon-text transition-all duration-200 uppercase">
                            {detectedText}
                        </h2>
                    </div>
                    <div className="text-right hidden sm:block">
                        <div className="text-xs text-slate-400 mb-1 font-mono">{t.confidence}</div>
                        <div className="h-2 w-32 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                            <div 
                                className="h-full bg-green-400 transition-all duration-300 shadow-[0_0_10px_rgba(74,222,128,0.5)]" 
                                style={{ width: `${confidence * 100}%` }}
                            ></div>
                        </div>
                        <div className="text-green-400 font-mono text-xl mt-1">{(confidence * 100).toFixed(0)}%</div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: DIALOGUE (Split Screen with Text-to-Sign) */}
        {activeMode === AppMode.DIALOGUE && (
          <div className="flex flex-col md:flex-row h-full">
            {/* Top/Left: Camera (Input) */}
            <div className="h-1/3 md:h-full md:w-1/2 p-4 pb-2 md:pb-4 md:pr-2">
               <div className="w-full h-full rounded-2xl overflow-hidden border border-slate-700 relative shadow-lg bg-black">
                  <CameraView 
                    onGestureDetected={handleGesture} 
                    isActive={!sosActive} 
                    mode={activeMode}
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/10">
                     <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">{t.detectedSign}</p>
                     <p className="text-2xl font-bold text-white">{detectedText}</p>
                  </div>
               </div>
            </div>

            {/* Bottom/Right: Chat (Output) */}
            <div className="h-2/3 md:h-full md:w-1/2 p-4 pt-2 md:pt-4 md:pl-2 flex flex-col relative">
              <div className="flex-1 bg-slate-800/50 rounded-2xl border border-slate-700 flex flex-col overflow-hidden relative">
                <div className="p-4 border-b border-slate-700 bg-slate-800/80">
                   <h3 className="font-bold text-white flex items-center gap-2">
                      <MessageSquare size={18} className="text-blue-400" />
                      {t.conversation}
                   </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl shadow-lg overflow-hidden ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-slate-700 text-slate-200 rounded-bl-sm'}`}>
                        {/* If message has a Sign Image, show it */}
                        {msg.signData && (
                          <div className="w-full">
                              <div className="aspect-video bg-black relative">
                                <img src={msg.signData.image} alt={msg.signData.name} className="w-full h-full object-cover" />
                                <div className="absolute bottom-0 left-0 w-full bg-black/50 p-2 text-center text-xs text-white">
                                    {language === 'en' ? msg.signData.name : msg.signData.name_hi}
                                </div>
                              </div>
                          </div>
                        )}
                        <div className="px-5 py-3">
                            <p className="text-sm md:text-base">{msg.text}</p>
                            {msg.signData && (
                                <p className="text-xs mt-2 opacity-80 border-t border-white/20 pt-2 italic">
                                    {language === 'en' ? msg.signData.description : msg.signData.description_hi}
                                </p>
                            )}
                            <span className="text-[10px] opacity-60 block mt-1 text-right">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-slate-800 border-t border-slate-700 z-30">
                   <div className="flex gap-2 items-center">
                       <input 
                          type="text" 
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder={isListening ? t.listening : t.typePlaceholder}
                          className={`flex-1 bg-slate-900 border rounded-xl px-4 py-3 focus:outline-none focus:ring-1 transition-all text-sm ${isListening ? 'border-red-500 ring-red-500 animate-pulse' : 'border-slate-600 focus:border-blue-500 focus:ring-blue-500'}`}
                       />
                       
                       <button
                          onClick={handleVoiceInput}
                          className={`p-3 rounded-xl transition-all shadow-lg ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                       >
                          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                       </button>

                       <button 
                          onClick={() => handleSendMessage()}
                          className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-colors shadow-lg shadow-blue-900/20"
                       >
                          <Send size={20} />
                       </button>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE 3: LEARNING (Grid Only - No Camera) */}
        {activeMode === AppMode.LEARNING && (
           <LearningMode language={language} />
        )}

      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden flex bg-slate-900 border-t border-slate-800 pb-safe">
         <button 
            onClick={() => setActiveMode(AppMode.INTERPRETER)}
            className={`flex-1 py-4 flex flex-col items-center gap-1 ${activeMode === AppMode.INTERPRETER ? 'text-green-400' : 'text-slate-500'}`}
         >
            <Hand size={20} />
            <span className="text-[10px] font-medium">{t.interpreter}</span>
         </button>
         <button 
            onClick={() => setActiveMode(AppMode.DIALOGUE)}
            className={`flex-1 py-4 flex flex-col items-center gap-1 ${activeMode === AppMode.DIALOGUE ? 'text-blue-400' : 'text-slate-500'}`}
         >
            <MessageSquare size={20} />
            <span className="text-[10px] font-medium">{t.dialogue}</span>
         </button>
         <button 
            onClick={() => setActiveMode(AppMode.LEARNING)}
            className={`flex-1 py-4 flex flex-col items-center gap-1 ${activeMode === AppMode.LEARNING ? 'text-purple-400' : 'text-slate-500'}`}
         >
            <BookOpen size={20} />
            <span className="text-[10px] font-medium">{t.learning}</span>
         </button>
      </div>

    </div>
  );
}