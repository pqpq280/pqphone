import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Globe, Phone, Battery, Wifi, Signal, 
  AlertTriangle, Power, ArrowLeft, Send, Search, X, 
  Camera, Music, Mail, Settings, Flashlight, Mic, Play, 
  Terminal, Lock, Map, Calendar, Clock, Cloud, ChevronRight, Bell, Navigation
} from 'lucide-react';

// --- AUDIO ENGINE ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const playSound = (type) => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;

  if (type === 'click') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'send') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, now); 
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  } else if (type === 'receive') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'lock') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'vibration') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth'; 
    osc.frequency.setValueAtTime(80, now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.setValueAtTime(0.3, now + 0.3);
    gain.gain.linearRampToValueAtTime(0, now + 0.4);
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } else if (type === 'long-vibration') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(70, now);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0, now + 1.0);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 120;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }
};

// --- STYLES (iOS 17 Style Refined) ---
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;900&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;800&display=swap');
  
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background-color: #121212;
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100vh;
    overflow: hidden;
    user-select: none;
  }

  /* iOS Frame Physics */
  .iphone-frame-pro {
    position: relative;
    width: 393px;
    height: 852px;
    background: #000;
    border-radius: 56px;
    box-shadow: 
      0 0 0 2px #333,
      0 0 0 6px #1a1a1a,
      0 0 0 7px #000,
      0 40px 100px -20px rgba(0,0,0,0.8);
    overflow: hidden;
    transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }

  .shake-screen { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both infinite; }
  
  @keyframes shake {
    10%, 90% { transform: translate3d(-1px, 0, 0); }
    20%, 80% { transform: translate3d(2px, 0, 0); }
    30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
    40%, 60% { transform: translate3d(4px, 0, 0); }
  }

  .dynamic-island {
    position: absolute;
    top: 11px;
    left: 50%;
    transform: translateX(-50%);
    background: #000;
    z-index: 2000;
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }
  .island-idle { width: 124px; height: 36px; border-radius: 20px; }
  .island-expanded { width: 370px; height: 84px; border-radius: 44px; }

  .ios-glass {
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(25px) saturate(180%);
    -webkit-backdrop-filter: blur(25px) saturate(180%);
  }

  .ios-glass-dark {
    background: rgba(30, 30, 30, 0.5);
    backdrop-filter: blur(40px) saturate(180%);
    -webkit-backdrop-filter: blur(40px) saturate(180%);
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  }
  
  .dock-glass {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(50px) saturate(150%);
    -webkit-backdrop-filter: blur(50px) saturate(150%);
    border: 1px solid rgba(255,255,255,0.05);
  }
  
  .bubble {
    max-width: 75%;
    padding: 10px 16px;
    border-radius: 20px;
    font-size: 16px;
    line-height: 1.4;
    position: relative;
    word-break: break-word;
  }
  .bubble-left { background: #3a3a3c; color: white; border-bottom-left-radius: 4px; }
  .bubble-right { background: #007aff; color: white; border-bottom-right-radius: 4px; }

  .terminal-text {
    font-family: 'JetBrains Mono', monospace;
    text-shadow: 0 0 5px rgba(0, 255, 0, 0.5);
  }

  .app-icon-shape {
    border-radius: 22.5%; 
    box-shadow: 0 1px 2px rgba(0,0,0,0.2);
  }

  .glitch-overlay {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(0deg, rgba(255,0,0,0.1) 0px, transparent 1px, transparent 3px);
    pointer-events: none;
    z-index: 9999;
    mix-blend-mode: overlay;
    opacity: 0.8;
  }
  
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
`;

// --- COMPONENTS ---

// 알림 뱃지 제거됨
const IOSIcon = ({ icon: Icon, label, color, gradient, onClick, iconImage }) => (
  <div onClick={onClick} className="flex flex-col items-center gap-1.5 cursor-pointer active:brightness-75 active:scale-95 transition-all duration-200 z-10">
    <div className={`w-[62px] h-[62px] app-icon-shape flex items-center justify-center text-white relative overflow-hidden ${color}`} style={{ background: gradient }}>
      {/* iOS style icon gloss */}
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none"></div>
      
      {iconImage ? (
        <img src={iconImage} alt={label} className="w-full h-full object-cover" />
      ) : (
        <Icon size={32} strokeWidth={1.5} className="drop-shadow-sm z-10" />
      )}
    </div>
    <span className="text-[12px] font-normal text-white tracking-tight drop-shadow-md opacity-90">{label}</span>
  </div>
);

const LockScreenBtn = ({ icon: Icon, onClick }) => (
  <button onClick={onClick} className="w-[50px] h-[50px] rounded-full bg-[#1e1e1e]/40 backdrop-blur-xl flex items-center justify-center text-white active:bg-white active:text-black transition-colors duration-200 shadow-lg ring-1 ring-white/10">
    <Icon size={22} strokeWidth={1.5} />
  </button>
);

// --- MAIN APP ---

export default function App() {
  const [started, setStarted] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [currentApp, setCurrentApp] = useState('home');
  const [time, setTime] = useState(new Date());
  
  // Game States
  const [virusLevel, setVirusLevel] = useState(0); 
  const [isEmergency, setIsEmergency] = useState(false);
  const [banner, setBanner] = useState(null);
  const [terminalLogs, setTerminalLogs] = useState([]); 
  const [messageInput, setMessageInput] = useState(""); 
  const [isSpamming, setIsSpamming] = useState(false);
  const terminalIntervalRef = useRef(null); 
  
  // Messages Data
  const [messages, setMessages] = useState([
    { id: 1, text: "지금 당장 폰 종료하고 내가 집 찾아갈 때까지 가만히 있어", sender: 'Hyung' },
  ]);

  // Hyung's Idle Script (답장 안 할 때 오는 문자들 - 순서대로)
  const HyungIdleScript = [
    "ㅁ세지 권한 탈취 가능성 ㅇ있으니까 답장하지마",
    ":)",
    "ㅋㅋ",
    "아",
    "아까 문자는 무시해 ㅎㅎ",
    "왜 답장이 없어?",
    "뭐든 보내 봐",
    "아무거나",
    "응?",
    ".이라도.",
    "안 속네 ㅋㅋㅋㅋ",
    "문은 열어놔 ㅋㅋ",
    "누가 문 두드리는 소리 안 들려?",
    "지금 갈게.",
    "거의 다 왔어.",
    "도착! ㅎㅎ",
    "문 왜 안 열어줘? ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ"
  ];
  const [idleScriptIndex, setIdleScriptIndex] = useState(0);
  
  const [mapError, setMapError] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentApp]);

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- LOGIC: Hyung'S IDLE MESSAGES (SEQUENTIAL) ---
  useEffect(() => {
    if (!started || isSpamming) return;

    const idleInterval = setInterval(() => {
        // 35% 확률로 형이 메시지를 보냄 (답장 안해도)
        if (Math.random() < 0.75) {
            const msgText = HyungIdleScript[idleScriptIndex];
            
            setMessages(prev => [...prev, { id: Date.now(), text: msgText, sender: 'Hyung' }]);
            
            // 다음 인덱스로 이동, 마지막이면 마지막 유지
            setIdleScriptIndex(prev => Math.min(prev + 1, HyungIdleScript.length - 1));

            // 앱이 메시지 앱이 아니거나 잠겨있으면 배너 알림
            if (isLocked || currentApp !== 'messages') {
                showBanner("형", msgText);
            } else {
                playSound('receive');
            }
        }
    }, 3000); // 3초마다 체크

    return () => clearInterval(idleInterval);
  }, [started, isSpamming, isLocked, currentApp, idleScriptIndex]);


  // --- LOGIC: VIRUS & CONCLUDE NOTIFICATIONS ---
  useEffect(() => {
    if (virusLevel > 0) {
      const interval = setInterval(() => {
        if (virusLevel > 20 && virusLevel < 100) setVirusLevel(prev => Math.min(prev + 0.5, 100));
        if (virusLevel > 40 && Math.random() < 0.05) playSound('vibration');

        if (virusLevel > 15 && Math.random() < 0.03) { 
            const sysMsgs = ["'판도모니움'이 접속하지 않은 지 280일째입니다.", "◼️◼️◼️◼️◼️가 당신의 근황을 궁금해 합니다.", "◼️◼️◼️◼️◼️가 당신의 근황을 궁금해한다니까?", "◼️◼️◼️◼️◼️가", "접속하지 않은 지 280일째입니다."];
            const msg = sysMsgs[Math.floor(Math.random() * sysMsgs.length)];
            
            playSound('error');
            setBanner({ title: "SYSTEM", body: msg });
            setTimeout(() => setBanner(null), 3000);
        }

        if (virusLevel > 95 && !isEmergency) {
            setIsEmergency(true);
            playSound('long-vibration');
        }
      }, 1000 - (virusLevel * 5));
      return () => clearInterval(interval);
    }
  }, [virusLevel, isEmergency]);

  useEffect(() => {
    if (currentApp !== 'conclude') {
        if (terminalIntervalRef.current) {
            clearInterval(terminalIntervalRef.current);
            terminalIntervalRef.current = null;
        }
    }
  }, [currentApp]);

  const showBanner = (title, body) => {
    playSound('receive');
    setBanner({ title, body });
    setTimeout(() => playSound('vibration'), 200); 
    setTimeout(() => setBanner(null), 5000);
  };

  // --- LOGIC: MESSAGING & INFINITE SPAM ---

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    // User Send
    const newMsg = { id: Date.now(), text: messageInput, sender: 'user' };
    setMessages(prev => [...prev, newMsg]);
    setMessageInput("");
    playSound('send');

    // Hyung Reacts -> Trigger Infinite Spam
    setTimeout(() => {
        triggerInfiniteSpam();
    }, 1000);
  };

  const triggerInfiniteSpam = () => {
    setIsSpamming(true); 
    setVirusLevel(prev => Math.max(prev, 30)); 
    playSound('long-vibration'); 

    const spamInterval = setInterval(() => {
      const spamTexts = ["걸렸네", "ㅋㅋㅋ", "답장하지말랬잖아", "움직이지마", "찾았다ㅋㅋ"];
      const text = spamTexts[Math.floor(Math.random() * spamTexts.length)];
      
      setMessages(prev => {
          const newMsgs = [...prev, { id: Date.now() + Math.random(), text: text.repeat(Math.ceil(Math.random() * 5)), sender: 'Hyung' }];
          if (newMsgs.length > 50) return newMsgs.slice(newMsgs.length - 50);
          return newMsgs;
      });

      setVirusLevel(prev => Math.min(prev + 1, 99)); 
      playSound('vibration'); 
      
      if (Math.random() > 0.7) {
          setBanner({ title: "형", body: text.repeat(3) });
          setTimeout(() => setBanner(null), 1000);
      }
    }, 120); 
  };

  const runTerminalSequence = () => {
    if (terminalIntervalRef.current) return; 

    setVirusLevel(20);
    const normalSeq = [
        "> SIGNAL RECEIVED", 
        "> ORIGIN: ◼️◼️◼️◼️◼️",
        "> IDENTIFIER MATCH: PANDOMONIUM",
        "> CALL ACCEPTED WITHOUT RESPONSE",
        "> STACK TRACE CORRUPTED",
        "> JUMP 0xDARKREALM",
        "> EXEC ::bind_presence",
        "> BIND FAILED",
        "> DO NOT RESISTANCE",
        "> RETRYING",
        "> RETRYING WITH ADJUSTMENTS",
        "> THIS PROCESS IS REQUIRED",
        "> REMAIN STILL",
        "> COMPLETION IS INEVITABLE"
    ];
    const glitchMsg = "> YOU CANNOT DISCONNECT FROM THIS";
    
    let i = 0;
    
    terminalIntervalRef.current = setInterval(() => {
        if (i < normalSeq.length) {
            playSound('click');
            setTerminalLogs(prev => [...prev, normalSeq[i]]);
            i++;
        } 
        else {
            if (Math.random() > 0.5) playSound('vibration'); 
            setVirusLevel(prev => Math.min(prev + 0.2, 99));
            
            setTerminalLogs(prev => {
                const newLogs = [...prev, glitchMsg];
                if (newLogs.length > 25) return newLogs.slice(newLogs.length - 25);
                return newLogs;
            });
        }
    }, 200); 
  };

  const unlockPhone = () => {
    playSound('lock');
    setIsLocked(false);
  };

  // --- RENDER ---

  if (!started) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#000]">
        <style>{styles}</style>
        <div onClick={() => { setStarted(true); playSound('click'); }} className="iphone-frame-pro flex items-center justify-center cursor-pointer group hover:scale-[1.01] transition-transform bg-[#0a0a0a] shadow-2xl">
            <Power size={64} className="text-white/20 group-hover:text-white transition-colors duration-700 animate-pulse" />
        </div>
        <p className="text-white/30 mt-8 text-xs tracking-widest uppercase font-mono">Touch to Initialize System</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <style>{styles}</style>

      <div className={`iphone-frame-pro ${virusLevel > 40 || isSpamming ? 'shake-screen' : ''}`}>
        
        {/* --- DYNAMIC ISLAND --- */}
        <div className={`dynamic-island ${virusLevel > 0 ? 'island-expanded' : 'island-idle'} shadow-2xl`}>
           {virusLevel > 0 && (
             <div className="flex items-center gap-3 px-4 w-full animate-fade-up">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center animate-pulse ${virusLevel > 50 ? 'bg-red-500/20' : 'bg-yellow-500/20'}`}>
                    <AlertTriangle size={16} className={virusLevel > 50 ? "text-red-500" : "text-yellow-500"} />
                </div>
                <div className="flex-1">
                    <p className="text-[10px] font-bold text-red-500 uppercase tracking-wide">
                        {virusLevel > 60 ? "CRITICAL FAILURE" : "SYSTEM ALERT"}
                    </p>
                    <div className="w-full bg-gray-800 h-1.5 mt-1 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full transition-all duration-300" style={{ width: `${Math.min(100, virusLevel)}%` }}></div>
                    </div>
                </div>
             </div>
           )}
        </div>

        {/* --- STATUS BAR --- */}
        <div className="absolute top-0 w-full h-14 px-7 flex justify-between items-center text-white z-50 pt-2.5">
            <span className="text-[15px] font-semibold tracking-wide pl-2 select-none">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
            </span>
            <div className="flex gap-1.5 items-center pr-1">
                {!mapError ? (
                  <>
                    <Signal size={16} fill="currentColor" />
                    <Wifi size={18} />
                  </>
                ) : (
                   <span className="text-[11px] font-bold text-red-500 mr-1 animate-pulse">ST</span>
                )}
                <div className="relative w-[25px] h-[12px] border border-white/30 rounded-[4px] flex items-center justify-start px-[1.5px]">
                     <div className={`h-[8px] rounded-[2px] ${virusLevel > 50 ? 'bg-red-500' : 'bg-white'} w-full`}></div>
                     <div className="absolute -right-[3px] top-1/2 -translate-y-1/2 w-[1.5px] h-[4px] bg-white/30 rounded-r-sm"></div>
                </div>
            </div>
        </div>

        {/* --- WALLPAPER & LAYERS --- */}
        <div className="absolute inset-0 bg-black overflow-hidden">
            <div className={`absolute inset-0 bg-cover bg-center transition-all duration-700 ${isLocked ? 'scale-105' : 'scale-100'}`} 
                 style={{ 
                   backgroundImage: `url('https://images.unsplash.com/photo-1621360841012-6a5ce8c8c7f3?q=80&w=1000&auto=format&fit=crop')`, 
                   filter: virusLevel > 50 ? 'hue-rotate(90deg) contrast(1.2) blur(1px)' : 'brightness(0.9)'
                 }} />
            
            {!isLocked && <div className="absolute inset-0 bg-black/5 backdrop-blur-[0.5px]" />}
            {virusLevel > 20 && <div className="glitch-overlay" />}

            {/* --- BANNER NOTIFICATION --- */}
            {banner && (
              <div className="absolute top-14 left-3 right-3 ios-glass rounded-[24px] p-4 z-[4000] shadow-2xl animate-fade-up cursor-pointer flex items-center gap-3.5 ring-1 ring-black/5" onClick={() => { setCurrentApp('messages'); setBanner(null); if(isLocked) unlockPhone(); }}>
                 <div className={`w-[40px] h-[40px] rounded-[9px] flex items-center justify-center text-white shrink-0 shadow-sm ${banner.title === 'SYSTEM' ? 'bg-black' : 'bg-[#4CD964]'}`}>
                    {banner.title === 'SYSTEM' ? <Terminal size={22} color="red" /> : <MessageSquare size={22} fill="white" />}
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                       <span className="font-bold text-[14px] text-black tracking-tight">{banner.title}</span>
                       <span className="text-[12px] text-gray-500/80">now</span>
                    </div>
                    <p className={`text-[14px] leading-snug truncate ${banner.title === 'SYSTEM' ? 'text-red-600 font-mono font-bold' : 'text-gray-800'}`}>{banner.body}</p>
                 </div>
              </div>
            )}

            {/* --- LOCK SCREEN --- */}
            {isLocked ? (
                <div className="absolute inset-0 z-10 flex flex-col items-center pt-24 text-white pb-8 animate-in fade-in duration-500">
                    <div className="flex flex-col items-center mb-8 mt-4">
                        <Lock size={20} className="mb-4 opacity-60" fill="currentColor" />
                        <h1 className="text-[86px] font-[200] tracking-tight leading-none text-white/95 drop-shadow-md font-[Inter] select-none">
                            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                        </h1>
                        <p className="text-[20px] font-medium mt-1 text-white/90 drop-shadow-sm tracking-wide">Friday, December 25</p>
                    </div>
                    
                    {/* Lock Screen Notification List */}
                    <div className="mt-auto w-full px-3 space-y-2 mb-14 max-h-[380px] overflow-hidden flex flex-col justify-end">
                        {messages.slice(-3).map((m, i) => (
                            <div key={i} onClick={unlockPhone} className="ios-glass-dark rounded-[20px] p-4 flex items-start gap-3 shadow-sm active:scale-[0.98] transition-transform cursor-pointer">
                                <div className="w-10 h-10 bg-[#4CD964] rounded-[10px] flex items-center justify-center text-white shrink-0">
                                    <MessageSquare size={22} fill="white" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[15px] font-semibold text-white">형</span>
                                        <span className="text-[12px] text-white/60">now</span>
                                    </div>
                                    <p className="text-[14px] text-white/90 leading-snug truncate">{m.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="w-full flex justify-between px-12 mb-8">
                        <LockScreenBtn icon={Flashlight} onClick={() => playSound('click')} />
                        <LockScreenBtn icon={Camera} onClick={() => playSound('click')} />
                    </div>
                    
                    <div className="w-[134px] h-[5px] bg-white rounded-full mb-2 opacity-100"></div>
                </div>
            ) : (
                <div className="absolute inset-0 z-10">
                    
                    {/* --- HOME SCREEN --- */}
                    {currentApp === 'home' && (
                        <div className="pt-20 px-6 h-full flex flex-col animate-in zoom-in-95 duration-300">
                            <div className="grid grid-cols-4 gap-y-7 gap-x-5 mt-2">
                                <IOSIcon icon={Mail} label="Mail" gradient="linear-gradient(180deg, #5AB1FF 0%, #007AFF 100%)" />
                                <IOSIcon icon={Calendar} label="Calendar" gradient="linear-gradient(180deg, #FFFFFF 0%, #F2F2F7 100%)" color="text-black" />
                                <IOSIcon icon={Map} label="Maps" gradient="linear-gradient(180deg, #A8E893 0%, #34C759 100%)" 
                                    onClick={() => { setCurrentApp('maps'); setMapError(true); playSound('long-vibration'); }} 
                                />
                                <IOSIcon icon={Clock} label="Clock" gradient="linear-gradient(180deg, #333 0%, #000 100%)" />
                                <IOSIcon icon={Settings} label="Settings" gradient="linear-gradient(180deg, #8E8E93 0%, #636366 100%)" />
                                <IOSIcon icon={Terminal} label="CONCLUDE" gradient="linear-gradient(180deg, #333 0%, #000 100%)" onClick={() => setCurrentApp('conclude')} />
                                {virusLevel > 30 && <IOSIcon icon={AlertTriangle} label="PANIC" gradient="red" />}
                            </div>
                            
                            <div className="mt-auto mb-6 flex justify-center gap-2">
                                <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm"></div>
                                <div className="w-1.5 h-1.5 bg-white/30 rounded-full shadow-sm"></div>
                            </div>

                            {/* Dock */}
                            <div className="mx-1.5 mb-8 h-[96px] dock-glass rounded-[32px] flex items-center justify-evenly px-4 pb-1 shadow-lg ring-1 ring-white/5">
                                <IOSIcon icon={Phone} label="" gradient="linear-gradient(180deg, #34C759 0%, #30B753 100%)" />
                                <IOSIcon icon={Globe} label="" gradient="linear-gradient(180deg, #5AC8FA 0%, #007AFF 100%)" />
                                <IOSIcon icon={MessageSquare} label="" gradient="linear-gradient(180deg, #34C759 0%, #30B753 100%)" onClick={() => setCurrentApp('messages')} />
                                <IOSIcon icon={Music} label="" gradient="linear-gradient(180deg, #FF2D55 0%, #D81A3D 100%)" />
                            </div>
                        </div>
                    )}

                    {/* --- MAPS APP --- */}
                    {currentApp === 'maps' && (
                        <div className="absolute inset-0 bg-[#F5F5F7] flex flex-col animate-in zoom-in-95">
                             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-50">
                                <div className="w-24 h-24 bg-blue-500 rounded-[22px] flex items-center justify-center mb-6 shadow-2xl animate-pulse">
                                    <Navigation size={48} color="white" fill="white" />
                                </div>
                                <h2 className="text-white text-2xl font-bold mb-3 tracking-tight">GPS Signal Lost</h2>
                                <p className="text-white/60 text-[15px] mb-8 px-10 text-center leading-relaxed">
                                    Cannot locate device due to unknown interference.<br/>Please move to an open area.
                                </p>
                                <button onClick={() => setCurrentApp('home')} className="px-8 py-3.5 bg-white rounded-full text-black font-bold text-[15px] active:scale-95 transition-transform">
                                    Return Home
                                </button>
                             </div>
                        </div>
                    )}

                    {/* --- MESSAGES APP --- */}
                    {currentApp === 'messages' && (
                        <div className="absolute inset-0 bg-black flex flex-col animate-in slide-in-from-right duration-300">
                            {/* Header */}
                            <div className="pt-14 pb-3 px-2 bg-[#1c1c1e]/80 backdrop-blur-xl border-b border-white/10 z-20 flex items-center sticky top-0">
                                <button onClick={() => setCurrentApp('home')} className="flex items-center text-[#0A84FF] pr-2 active:opacity-50 pl-2">
                                    <ArrowLeft size={22} />
                                    <span className="text-[17px] ml-1 tracking-tight">Back</span>
                                </button>
                                <div className="flex flex-col items-center mx-auto pr-16">
                                    <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center text-xs mb-0.5 font-bold text-white shadow-sm">형</div>
                                    <span className="text-[12px] text-white/90 font-medium">Hyung <ChevronRight size={10} className="inline opacity-50"/></span>
                                </div>
                            </div>

                            {/* Chat List */}
                            <div className="flex-1 p-4 space-y-1 overflow-y-auto no-scrollbar bg-black pb-6">
                                <div className="text-center text-[#8E8E93] text-[11px] font-medium my-4">Today 10:23 AM</div>
                                {messages.map((m, idx) => (
                                    <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 ${idx > 0 && messages[idx-1].sender === m.sender ? 'mt-0.5' : 'mt-2'}`}>
                                        <div className={`bubble ${m.sender === 'user' ? 'bubble-right' : 'bubble-left'}`}>
                                            {m.text}
                                        </div>
                                    </div>
                                ))}
                                {isSpamming && (
                                     <div className="flex justify-start mt-2">
                                         <div className="bg-[#3a3a3c] px-4 py-3 rounded-[18px] rounded-tl-[4px] flex gap-1">
                                             <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                             <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                                             <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                                         </div>
                                     </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-3 bg-[#1c1c1e]/90 backdrop-blur-md pb-8 border-t border-white/10">
                                <div className="flex gap-3 items-end">
                                    <div className="mb-2 text-[#8E8E93]"><Camera size={26} strokeWidth={1.5} /></div>
                                    <div className="flex-1 bg-[#2C2C2E] border border-[#3A3A3C] rounded-[20px] min-h-[36px] flex items-center px-4 py-1 relative">
                                        <input 
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                            placeholder="iMessage"
                                            className="bg-transparent w-full outline-none text-white text-[16px] placeholder:text-[#8E8E93]"
                                            disabled={virusLevel > 50 || isSpamming}
                                        />
                                    </div>
                                    <button 
                                        onClick={handleSendMessage}
                                        className={`mb-1 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${messageInput ? 'bg-[#34C759] text-white scale-100' : 'bg-[#3A3A3C] text-[#8E8E93] scale-95'}`}>
                                        <Send size={15} fill="currentColor" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- CONCLUDE APP (Terminal) --- */}
                    {currentApp === 'conclude' && (
                        <div className="absolute inset-0 bg-black flex flex-col pt-14 animate-in zoom-in-95">
                            <div className="flex justify-between items-center px-4 py-2 border-b border-green-900/30">
                                <h2 className="text-green-500 font-mono text-sm tracking-wider">ROOT_ACCESS</h2>
                                <X onClick={() => setCurrentApp('home')} className="text-green-700 cursor-pointer hover:text-green-400" />
                            </div>
                            <div className="flex-1 p-6 font-mono text-[13px] text-green-500 space-y-2 overflow-hidden bg-black/90">
                                {terminalLogs.length === 0 && (
                                    <div className="flex flex-col items-center justify-center h-full gap-6 opacity-60">
                                        <Terminal size={64} strokeWidth={1} />
                                        <button onClick={runTerminalSequence} className="border border-green-500 px-6 py-3 rounded text-sm hover:bg-green-500 hover:text-black transition-colors font-bold tracking-widest">
                                            INITIALIZE_CONNECTION
                                        </button>
                                    </div>
                                )}
                                {terminalLogs.map((log, i) => (
                                    <div key={i} className="break-all terminal-text">{log}</div>
                                ))}
                                {terminalLogs.length > 0 && <div className="w-2.5 h-5 bg-green-500 animate-pulse" />}
                            </div>
                        </div>
                    )}

                    {/* --- EMERGENCY ALERT POPUP --- */}
                    {isEmergency && (
                        <div className="absolute inset-0 z-[5000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in zoom-in-95">
                            <div className="bg-[#1c1c1e] w-full max-w-[320px] rounded-[24px] overflow-hidden shadow-2xl ring-1 ring-white/10 relative">
                                <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none"></div>
                                
                                <div className="p-8 text-center relative z-10">
                                    <div className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg animate-bounce">
                                        <AlertTriangle size={28} color="white" fill="white" />
                                    </div>
                                    <h3 className="text-white font-bold text-[19px] mb-3">Emergency Alert</h3>
                                    <p className="text-white/90 font-normal text-[14px] leading-relaxed">
                                        CRITICAL THREAT DETECTED.
                                        <br/>
                                        DO NOT OPEN THE DOOR.
                                        <br/><br/>
                                        <span className="font-mono text-red-400 font-bold tracking-wider">THEY ARE LISTENING.</span>
                                    </p>
                                </div>
                                <div className="border-t border-white/15 flex relative z-10">
                                    <button onClick={() => { setIsEmergency(false); setVirusLevel(99); }} className="flex-1 py-4 text-red-500 font-bold text-[17px] active:bg-white/10 transition-colors">
                                        ACKNOWLEDGE
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            )}
            
            {/* Home Indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-white rounded-full z-[100] cursor-pointer active:scale-90 transition-transform shadow-lg opacity-80" onClick={() => { playSound('click'); setCurrentApp('home'); }} />
        </div>
      </div>
    </div>
  );
}