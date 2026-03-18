
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Button';
import { Mic, MicOff, Video, VideoOff, Send, Users, MessageSquare, Radio, Maximize2, Minimize2, AlertCircle, Hand, Play, Clock, ChevronLeft, ChevronDown, ChevronUp, Plus, Edit2, Trash2 } from 'lucide-react';
import { LivestreamRecording, LivestreamChatMessage } from '../types';
import { useAuth } from '../components/FirebaseProvider';
import { livestreamService } from '../services/livestreamService';
import { useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';

const Player = ReactPlayer as any;

export const Livestream: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const hasMembership = user?.membershipLevel !== 'none' || user?.role === 'admin';
  const [isLive, setIsLive] = useState(false);
  const [streamDuration, setStreamDuration] = useState(0);
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [viewers, setViewers] = useState(0);
  const [chatMessage, setChatMessage] = useState('');
  
  // New State for features
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  
  // Chat State
  const [isChatExpanded, setIsChatExpanded] = useState(false);

  // Recording Playback State
  const [activeRecording, setActiveRecording] = useState<LivestreamRecording | null>(null);
  const [recordings, setRecordings] = useState<LivestreamRecording[]>([]);
  const [messages, setMessages] = useState<LivestreamChatMessage[]>([]);

  const isAdmin = user?.role === 'admin';
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const unsubscribeRecordings = livestreamService.subscribeRecordings(setRecordings);
    const unsubscribeChat = livestreamService.subscribeChat(setMessages);
    return () => {
      unsubscribeRecordings();
      unsubscribeChat();
    };
  }, []);

  // Manual Camera/Mic Start Function
  const startMedia = async (video: boolean, audio: boolean) => {
    if (!isAdmin || activeRecording) return;
    
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Stop existing tracks if any
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        const newStream = await navigator.mediaDevices.getUserMedia({ 
            video: video ? { 
                aspectRatio: { ideal: 1.777 },
                facingMode: "user"
            } : false, 
            audio: audio
        });
        
        streamRef.current = newStream;
        if (videoRef.current) {
          videoRef.current.srcObject = newStream;
        }
      } else {
         throw new Error("Geen media devices ondersteund");
      }
    } catch (err: any) {
      console.error("Error accessing media:", err);
      let msg = "Kon geen camera/microfoon vinden.";
      if (err.name === 'NotAllowedError') msg = "Toegang tot camera/microfoon geweigerd. Controleer je browserinstellingen.";
      if (err.name === 'NotFoundError') msg = "Geen camera/microfoon apparaat gevonden op dit systeem.";
      setCameraError(msg);
      // Reset states on error
      if (video) setCameraOn(false);
      if (audio) setMicOn(false);
    }
  };

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Handle individual toggles
  const handleToggleCamera = () => {
    const nextState = !cameraOn;
    setCameraOn(nextState);
    if (nextState) {
      startMedia(true, micOn);
    } else if (!micOn) {
      stopMedia();
    } else {
      // Just stop video track
      streamRef.current?.getVideoTracks().forEach(track => track.stop());
      // We might need to restart with just audio or just update the stream
      // For simplicity, let's just restart with current states
      startMedia(false, micOn);
    }
  };

  const handleToggleMic = () => {
    const nextState = !micOn;
    setMicOn(nextState);
    if (nextState) {
      startMedia(cameraOn, true);
    } else if (!cameraOn) {
      stopMedia();
    } else {
      // Just stop audio track
      streamRef.current?.getAudioTracks().forEach(track => track.stop());
      startMedia(cameraOn, false);
    }
  };

  // Handle Toggle Live
  const handleToggleLive = async () => {
    const nextLiveState = !isLive;
    setIsLive(nextLiveState);
    if (nextLiveState) {
      setCameraOn(true);
      setMicOn(true);
      startMedia(true, true);
      // Clear chat when starting a new live
      await livestreamService.clearChat();
    } else {
      setCameraOn(false);
      setMicOn(false);
      stopMedia();
      // Clear chat when stopping live (as per "not visible after livestream")
      await livestreamService.clearChat();
    }
  };

  // Timer Effect
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    let interval: number;
    if (isLive) {
      interval = window.setInterval(() => {
        setStreamDuration(prev => prev + 1);
        setViewers(prev => Math.max(0, prev + Math.floor(Math.random() * 3) - 1));
      }, 1000);
      setViewers(12); // Initial viewers
    } else {
      setStreamDuration(0);
      setViewers(0);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !user) return;
    try {
      await livestreamService.sendChatMessage(user.id, user.name, chatMessage);
      setChatMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const toggleFullScreen = () => {
      setIsFullScreen(!isFullScreen);
  };

  const handleAddRecording = () => {
    navigate('/livestream/new');
  };

  const handleEditRecording = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    navigate(`/livestream/edit/${id}`);
  };

  const handleDeleteRecording = async (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation();
    if (window.confirm(`Weet je zeker dat je "${title}" wilt verwijderen?`)) {
      try {
        await livestreamService.deleteRecording(id);
      } catch (error) {
        console.error("Error deleting recording:", error);
        alert("Er is een fout opgetreden bij het verwijderen.");
      }
    }
  };

  const handleRecordingClick = (rec: LivestreamRecording) => {
      setActiveRecording(rec);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeRecording = () => {
      setActiveRecording(null);
  };

  // Logic to determine displayed messages
  const displayedMessages = isChatExpanded ? messages : messages.slice(-3);

  return (
    <div className={`
        flex flex-col gap-6 transition-all duration-300
        ${isFullScreen ? 'fixed inset-0 z-50 bg-black p-0' : 'w-full max-w-5xl mx-auto'}
    `}>
      
      {/* Main Studio Area (Video) */}
      <div className={`flex flex-col items-center justify-center w-full ${isFullScreen ? 'h-full' : ''}`}>
        {!isFullScreen && (
            <div className="mb-4 flex justify-between items-center w-full px-1">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {activeRecording ? activeRecording.title : 'Livestream Studio'}
                    </h1>
                    <p className="text-gray-500 text-sm">
                        {activeRecording ? 'Opname bekijken' : (isAdmin ? 'Zend live uit naar je community.' : 'Wacht op de live uitzending.')}
                    </p>
                </div>
                <div className="flex items-center gap-4">
                  {isAdmin && !activeRecording && !isLive && (
                    <Button onClick={handleAddRecording} size="sm" className="flex items-center">
                      <Plus size={18} className="mr-2" /> Uitzending Toevoegen
                    </Button>
                  )}
                  {isLive && !activeRecording && (
                      <div className="flex items-center space-x-4">
                          <div className="bg-red-600 text-white px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider animate-pulse flex items-center">
                              <Radio size={14} className="mr-2" /> LIVE
                          </div>
                          <div className="font-mono text-xl font-bold text-gray-700">
                              {formatTime(streamDuration)}
                          </div>
                      </div>
                  )}
                </div>
            </div>
        )}

        {/* Video Player / Preview Container - HORIZONTAL 16:9 Aspect Ratio */}
        <div className={`
            relative bg-black rounded-2xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col w-full
            ${isFullScreen ? 'h-full w-full rounded-none border-none' : 'aspect-video'}
        `}>
             {/* Header Overlay */}
             <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent z-20 flex justify-between items-start pointer-events-none">
                {isLive && !activeRecording ? (
                     <div className="bg-red-600 text-white px-2 py-1 rounded text-xs font-bold uppercase tracking-wider flex items-center">
                         <Users size={12} className="mr-1" /> {viewers}
                     </div>
                ) : (
                    <div>
                        {activeRecording && (
                            <button 
                                onClick={closeRecording} 
                                className="pointer-events-auto flex items-center text-white/80 hover:text-white bg-black/40 hover:bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-sm text-sm font-medium transition-colors"
                            >
                                <ChevronLeft size={16} className="mr-1" /> Terug naar Studio
                            </button>
                        )}
                    </div>
                )}
                
                <button 
                    onClick={toggleFullScreen}
                    className="pointer-events-auto p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors backdrop-blur-sm"
                    title={isFullScreen ? "Sluit volledig scherm" : "Volledig scherm"}
                >
                    {isFullScreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                </button>
             </div>

             {/* Video Feed or Recording Player */}
             <div className="flex-1 relative flex items-center justify-center bg-gray-900 overflow-hidden">
                 {activeRecording ? (
                    // Recording Player
                    <div className="w-full h-full relative group">
                        {activeRecording.videoUrl ? (
                            <div className="w-full h-full">
                                <Player 
                                    url={activeRecording.videoUrl} 
                                    width="100%" 
                                    height="100%" 
                                    controls={true}
                                    playing={false}
                                    light={activeRecording.thumbnail}
                                    playIcon={
                                        <div className="w-20 h-20 bg-elenchus-green rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-transform">
                                            <Play size={40} className="ml-1 fill-current" />
                                        </div>
                                    }
                                />
                            </div>
                        ) : (
                            <>
                                <img 
                                    src={activeRecording.thumbnail} 
                                    alt={activeRecording.title} 
                                    className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="w-20 h-20 bg-elenchus-green rounded-full flex items-center justify-center text-white shadow-2xl mb-4 cursor-pointer hover:scale-110 transition-transform">
                                            <Play size={40} className="ml-1 fill-current" />
                                        </div>
                                        <p className="text-white font-medium text-lg drop-shadow-md">{activeRecording.title}</p>
                                        <p className="text-gray-300 text-sm italic mt-2">Geen video beschikbaar</p>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    // Live Mode
                    <>
                        {isAdmin ? (
                            // Admin View: Camera or Error
                            cameraError ? (
                                <div className="flex flex-col items-center text-red-400 p-6 text-center">
                                    <AlertCircle size={48} className="mb-4" />
                                    <p className="font-bold mb-2">Camera fout</p>
                                    <p className="text-sm">{cameraError}</p>
                                    <Button size="sm" variant="outline" className="mt-4 border-gray-700 text-gray-300 hover:text-white" onClick={() => window.location.reload()}>Probeer opnieuw</Button>
                                </div>
                            ) : cameraOn ? (
                                <video 
                                    ref={videoRef} 
                                    autoPlay 
                                    muted 
                                    playsInline 
                                    className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]" 
                                />
                            ) : (
                                <div className="flex flex-col items-center text-gray-500">
                                    <VideoOff size={48} className="mb-2" />
                                    <p>Camera uitgeschakeld</p>
                                </div>
                            )
                        ) : (
                            // User View: Placeholder or Stream
                            <div className="flex flex-col items-center text-gray-500 text-center p-8">
                                {isLive ? (
                                    <>
                                        <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mb-6 animate-pulse">
                                            <div className="w-20 h-20 rounded-full bg-gray-700"></div>
                                        </div>
                                        <h3 className="text-white font-bold text-xl mb-2">Live stream bezig</h3>
                                        <p className="text-gray-400 text-sm">De verbinding wordt tot stand gebracht...</p>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
                                            <Radio size={32} />
                                        </div>
                                        <h3 className="text-gray-300 font-bold text-lg mb-1">Wachten op uitzending</h3>
                                        <p className="text-sm">De host is nog niet begonnen.</p>
                                    </>
                                )}
                            </div>
                        )}
                    </>
                )}
             </div>

             {/* Bottom Controls Overlay (Only visible in Live Mode) */}
             {!activeRecording && (
                 <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 pt-12 z-20">
                    {isAdmin ? (
                        // Admin Controls
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-center space-x-6">
                                <button 
                                    onClick={handleToggleMic}
                                    className={`p-4 rounded-full transition-all duration-200 transform hover:scale-105 ${micOn ? 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-md' : 'bg-red-500 text-white'}`}
                                    title="Microfoon"
                                >
                                    {micOn ? <Mic size={24} /> : <MicOff size={24} />}
                                </button>
                                
                                <Button 
                                    onClick={handleToggleLive}
                                    className={`px-8 py-4 rounded-full font-bold text-lg shadow-lg transition-transform active:scale-95 ${isLive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-elenchus-green hover:bg-green-700 text-white'}`}
                                >
                                    {isLive ? 'STOPPEN' : 'START LIVE'}
                                </Button>

                                <button 
                                    onClick={handleToggleCamera}
                                    className={`p-4 rounded-full transition-all duration-200 transform hover:scale-105 ${cameraOn ? 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-md' : 'bg-red-500 text-white'}`}
                                    title="Camera"
                                >
                                    {cameraOn ? <Video size={24} /> : <VideoOff size={24} />}
                                </button>
                            </div>
                        </div>
                    ) : (
                        // Member Controls
                        <div className="flex justify-center">
                            {isLive && hasMembership && (
                                <Button 
                                    onClick={() => setRequestSent(true)}
                                    disabled={requestSent}
                                    className={`w-full max-w-xs ${requestSent ? 'bg-green-900/50 text-green-200 cursor-default' : 'bg-elenchus-green text-white'}`}
                                >
                                    {requestSent ? 'Verzoek verzonden' : (
                                        <span className="flex items-center">
                                            <Hand size={18} className="mr-2" /> Deelname Aanvragen
                                        </span>
                                    )}
                                </Button>
                            )}
                            {!isLive && hasMembership && (
                                <p className="text-gray-400 text-sm italic">Deelname aanvragen is mogelijk zodra de stream live is.</p>
                            )}
                            {!hasMembership && (
                                <p className="text-gray-400 text-sm italic">Een membership is vereist om deel te nemen aan livestreams.</p>
                            )}
                        </div>
                    )}
                 </div>
             )}
        </div>
      </div>

      {/* Live Chat Section (Below Video) - Only visible when NOT watching a recording */}
      {!activeRecording && (
        <div className={`
            bg-white rounded-2xl shadow-soft border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 ease-in-out
            ${isFullScreen ? 'hidden' : 'w-full'}
            ${isChatExpanded ? 'h-[500px]' : 'h-auto'}
        `}>
            <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center shrink-0">
                <h3 className="font-bold text-gray-900 flex items-center">
                    <MessageSquare size={18} className="mr-2" /> Live Chat
                </h3>
                <button 
                    onClick={() => setIsChatExpanded(!isChatExpanded)}
                    className="text-xs font-medium text-gray-500 hover:text-elenchus-green flex items-center px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                >
                    {isChatExpanded ? (
                        <>Verkleinen <ChevronUp size={14} className="ml-1" /></>
                    ) : (
                        <>Uitbreiden <ChevronDown size={14} className="ml-1" /></>
                    )}
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {displayedMessages.map((msg) => (
                    <div key={msg.id} className="flex items-start space-x-2 animate-fadeIn">
                        <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold ${msg.userId === user?.id ? 'bg-elenchus-light text-elenchus-green' : 'bg-gray-200 text-gray-500'}`}>
                            {msg.userName.charAt(0)}
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-700">{msg.userName}</p>
                            <p className="text-sm text-gray-600 leading-tight">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {!isChatExpanded && messages.length > 3 && (
                    <div className="text-center pt-2">
                        <button 
                            onClick={() => setIsChatExpanded(true)}
                            className="text-xs text-gray-400 hover:text-elenchus-green"
                        >
                            + {messages.length - 3} eerdere berichten
                        </button>
                    </div>
                )}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 shrink-0">
                <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 px-3 py-2 transition-all focus-within:ring-2 focus-within:ring-elenchus-green/20 focus-within:border-elenchus-green">
                    <input 
                        type="text" 
                        placeholder="Typ een bericht..."
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm placeholder-gray-400"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                    />
                    <button 
                        type="submit" 
                        disabled={!chatMessage.trim()}
                        className="text-elenchus-green hover:text-green-700 disabled:opacity-50 transition-colors"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </div>
      )}

      {/* Previous Recordings Grid */}
      {!isFullScreen && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
             <h2 className="text-xl font-bold text-gray-900">Eerdere Uitzendingen</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {recordings.map((rec) => (
                    <div 
                        key={rec.id}
                        onClick={() => handleRecordingClick(rec)}
                        className={`
                            bg-white rounded-xl shadow-sm border overflow-hidden cursor-pointer hover:shadow-md transition-all group relative
                            ${activeRecording?.id === rec.id ? 'ring-2 ring-elenchus-green border-transparent' : 'border-gray-100'}
                        `}
                    >
                        {isAdmin && (
                            <div className="absolute top-2 right-2 z-30 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={(e) => handleEditRecording(e, rec.id)}
                                    className="p-1.5 bg-white/90 rounded-full text-gray-600 hover:text-elenchus-green shadow-sm backdrop-blur-sm transition-colors"
                                    title="Bewerken"
                                >
                                    <Edit2 size={12} />
                                </button>
                                <button 
                                    onClick={(e) => handleDeleteRecording(e, rec.id, rec.title)}
                                    className="p-1.5 bg-white/90 rounded-full text-gray-600 hover:text-red-500 shadow-sm backdrop-blur-sm transition-colors"
                                    title="Verwijderen"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        )}
                        <div className="aspect-video bg-gray-200 relative overflow-hidden">
                            <img src={rec.thumbnail} alt={rec.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
                                {rec.duration}
                            </div>
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="bg-white/90 rounded-full p-2 text-elenchus-green">
                                    <Play size={20} className="ml-1 fill-current" />
                                </div>
                            </div>
                        </div>
                        <div className="p-3">
                            <h3 className="font-bold text-gray-900 text-sm line-clamp-2 leading-tight mb-2 group-hover:text-elenchus-green transition-colors">
                                {rec.title}
                            </h3>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span className="flex items-center"><Clock size={12} className="mr-1" /> {rec.date}</span>
                                <span className="flex items-center"><Users size={12} className="mr-1" /> {rec.views}</span>
                            </div>
                        </div>
                    </div>
                ))}
             </div>
          </div>
      )}
    </div>
  );
};
