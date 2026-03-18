
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { audiobookService } from '../services/audiobookService';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, CheckCircle2, Lock, ChevronDown, ChevronRight, Share2, Volume2, Mic2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Audiobook, Track } from '../types';

export const AudiobookDetail: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Audiobook | null>(null);
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  
  // Progress State
  const [currentTime, setCurrentTime] = useState(0); // Current track time in seconds
  const [totalBookDuration, setTotalBookDuration] = useState(0);
  const [accumulatedTime, setAccumulatedTime] = useState(0); // Time of all previous tracks

  // Audio Ref
  const audioRef = useRef<HTMLAudioElement>(null);

  // Helper functions
  const safePlay = async (audioElement: HTMLAudioElement) => {
      if (audioElement.isConnected) {
          try {
              await audioElement.play();
          } catch (e) {
              console.error("Playback error", e);
              setIsPlaying(false);
          }
      }
  };

  const timeToSeconds = (timeStr: string) => {
    if(!timeStr) return 0;
    const parts = timeStr.split(':').map(Number);
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
  };

  const formatSeconds = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if(hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const fetchBook = async () => {
      if (bookId) {
        const foundBook = await audiobookService.getById(bookId);
        if (foundBook) {
          setBook(foundBook);
          // Set initial active track
          const firstChapter = foundBook.chapters[0];
          if (firstChapter && firstChapter.tracks.length > 0) {
            setActiveTrack(firstChapter.tracks[0]);
          }
          
          // Expand all chapters by default
          const initialExpanded: Record<string, boolean> = {};
          foundBook.chapters.forEach(c => { initialExpanded[c.id] = true; });
          setExpandedChapters(initialExpanded);
        }
      }
    };
    fetchBook();
  }, [bookId]);

  // Calculate total duration and accumulated time
  useEffect(() => {
    if (book) {
        let total = 0;
        book.chapters.forEach(c => {
            c.tracks.forEach(t => {
                total += timeToSeconds(t.duration);
            });
        });
        setTotalBookDuration(total);
    }
  }, [book]);

  useEffect(() => {
    if (book && activeTrack) {
        let acc = 0;
        let found = false;
        for (const chapter of book.chapters) {
            for (const track of chapter.tracks) {
                if (track.id === activeTrack.id) {
                    found = true;
                    break;
                }
                acc += timeToSeconds(track.duration);
            }
            if (found) break;
        }
        setAccumulatedTime(acc);
        setCurrentTime(0); // Reset visual track time when track changes
    }
  }, [book, activeTrack]);


  // Effect to handle audio source and playback
  useEffect(() => {
    if (activeTrack && audioRef.current) {
        // Only update source if it changed
        const currentSrc = audioRef.current.src;
        // Check if activeTrack has a custom audioUrl
        if (activeTrack.audioUrl && currentSrc !== activeTrack.audioUrl) {
            audioRef.current.src = activeTrack.audioUrl;
            if (isPlaying) {
                safePlay(audioRef.current);
            }
        }
    }
  }, [activeTrack]);

  // Effect to toggle play/pause
  useEffect(() => {
      if (audioRef.current) {
          if (isPlaying) {
              safePlay(audioRef.current);
          } else {
              audioRef.current.pause();
          }
      }
  }, [isPlaying]);

  // Sync Progress Function
  const saveProgress = () => {
    if (book && totalBookDuration > 0) {
         // Get current time safely
         const currentSec = audioRef.current?.currentTime || 0;
         const currentTotalTime = accumulatedTime + currentSec;
         
         // Calculate percentage (0-100)
         const p = Math.max(0, Math.min(100, Math.round((currentTotalTime / totalBookDuration) * 100)));
         
         // Update service
         audiobookService.update(book.id, { progress: p });
    }
  };

  // Save progress on unmount or navigation
  useEffect(() => {
    return () => {
        saveProgress();
    };
  }, [book, accumulatedTime, totalBookDuration]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
    }
  };
  
  const handlePause = () => {
      setIsPlaying(false);
      saveProgress();
  };

  if (!book) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-500">
         <p className="mb-4">Luisterboek niet gevonden.</p>
         <Button onClick={() => navigate('/audiobooks')} variant="outline">Terug naar overzicht</Button>
      </div>
    );
  }

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev => ({
        ...prev,
        [chapterId]: !prev[chapterId]
    }));
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };
  
  const handleTrackSelect = (track: Track) => {
      if (!track.isLocked) {
          // If playing, save progress of current track before switching
          if (isPlaying) saveProgress();
          
          setActiveTrack(track);
          setIsPlaying(true);
      }
  };

  const globalCurrentTime = accumulatedTime + currentTime;
  const progressPercentage = totalBookDuration > 0 ? Math.min(100, (globalCurrentTime / totalBookDuration) * 100) : 0;

  // Helper to render the tracks list
  const renderChapters = (isMobile: boolean = false) => (
    <div className={`flex-1 overflow-y-auto ${isMobile ? 'p-4' : 'p-4'}`}>
        <h3 className="text-lg font-bold text-gray-900 mb-4 px-1 lg:hidden">Hoofdstukken</h3>
        {book.chapters.map((chapter) => (
            <div key={chapter.id} className="mb-2">
                <button 
                onClick={() => toggleChapter(chapter.id)}
                className="flex items-center justify-between w-full text-left font-semibold text-gray-800 mb-2 hover:text-elenchus-green py-2"
                >
                    <span className="text-sm">{chapter.title}</span>
                    {expandedChapters[chapter.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                
                {expandedChapters[chapter.id] && (
                    <div className="space-y-1">
                        {chapter.tracks.map((track) => (
                            <button 
                            key={track.id}
                            onClick={() => handleTrackSelect(track)}
                            className={`w-full flex items-center p-3 rounded-lg text-sm transition-colors border ${
                                activeTrack?.id === track.id 
                                ? 'bg-elenchus-light text-elenchus-green font-medium border-green-100' 
                                : 'text-gray-600 hover:bg-gray-50 border-transparent'
                            } ${track.isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="mr-3 shrink-0 w-8 flex justify-center">
                                    {track.isLocked ? (
                                        <Lock size={16} className="text-gray-400" />
                                    ) : activeTrack?.id === track.id && isPlaying ? (
                                        <div className="flex space-x-0.5 items-end h-4">
                                            <div className="w-1 bg-elenchus-green animate-[bounce_1s_infinite] h-2"></div>
                                            <div className="w-1 bg-elenchus-green animate-[bounce_1.2s_infinite] h-4"></div>
                                            <div className="w-1 bg-elenchus-green animate-[bounce_0.8s_infinite] h-3"></div>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-gray-400 font-mono">{track.duration}</span>
                                    )}
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="truncate leading-tight">{track.title}</p>
                                </div>
                                {track.isCompleted && (
                                    <CheckCircle2 size={14} className="ml-2 text-elenchus-green" />
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        ))}
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] overflow-hidden -m-4 md:-m-8 bg-white">
      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef} 
        onEnded={() => { setIsPlaying(false); saveProgress(); }} 
        onTimeUpdate={handleTimeUpdate}
        onPause={handlePause}
        onError={(e) => console.log("Audio Error", e)}
      />

      {/* Top Header */}
      <div className="bg-white border-b border-gray-100 px-4 md:px-6 py-3 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center overflow-hidden">
              <button onClick={() => navigate('/audiobooks')} className="mr-3 text-gray-500 hover:text-gray-900 shrink-0">
                  <ArrowLeft size={20} />
              </button>
              <div className="truncate">
                  <h1 className="font-bold text-gray-900 text-base md:text-lg truncate">{book.title}</h1>
                  <p className="text-xs text-gray-500 hidden md:block">{book.author}</p>
              </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0 ml-4">
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                  <Share2 size={18} />
              </button>
          </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden relative">
          
          {/* Main Content Area (Player + Info) */}
          <div className="flex-1 flex flex-col overflow-y-auto bg-gray-50">
             
             {/* Audio Player UI - Expanded Size */}
             <div className="bg-white p-8 md:p-12 flex flex-col items-center justify-center border-b border-gray-100 relative overflow-hidden shrink-0">
                 {/* Background blur effect */}
                 <div className="absolute inset-0 z-0 opacity-10 blur-3xl scale-125" style={{ backgroundImage: `url(${book.coverImage})`, backgroundPosition: 'center', backgroundSize: 'cover' }}></div>
                 
                 <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
                    {/* Larger Cover Image */}
                    <div className="w-64 h-64 md:w-80 md:h-80 rounded-2xl shadow-2xl mb-8 overflow-hidden relative group transition-all duration-500">
                        <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                    </div>
                    
                    <div className="text-center mb-8">
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{activeTrack?.title || 'Selecteer een track'}</h2>
                        <p className="text-gray-500 font-medium text-lg">{book.title} - {book.author}</p>
                    </div>

                    {/* Progress Bar (Visual) */}
                    <div className="w-full mb-8 group cursor-default max-w-lg">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-elenchus-green relative transition-all duration-500 ease-linear"
                                style={{ width: `${progressPercentage}%` }}
                            >
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-elenchus-green rounded-full shadow opacity-0 group-hover:opacity-100"></div>
                            </div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-2 font-mono">
                            <span>{formatSeconds(globalCurrentTime)}</span>
                            <span>{formatSeconds(totalBookDuration)}</span>
                        </div>
                    </div>

                    {/* Controls - Larger */}
                    <div className="flex items-center justify-between w-full max-w-sm px-4">
                        <button className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-50 rounded-full">
                            <SkipBack size={32} />
                        </button>
                        <button 
                            onClick={togglePlay}
                            className="w-20 h-20 bg-elenchus-green text-white rounded-full flex items-center justify-center shadow-xl hover:bg-elenchus-dark hover:scale-105 transition-all"
                        >
                            {isPlaying ? <Pause size={40} className="fill-current" /> : <Play size={40} className="ml-2 fill-current" />}
                        </button>
                        <button className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-50 rounded-full">
                            <SkipForward size={32} />
                        </button>
                    </div>

                    {/* Extra Controls */}
                    <div className="flex items-center space-x-8 mt-10">
                        <button className="text-sm font-bold text-gray-500 bg-gray-100 px-4 py-2 rounded-full hover:bg-gray-200 transition-colors">1.0x</button>
                        <button className="text-gray-400 hover:text-gray-600"><Volume2 size={24} /></button>
                    </div>
                 </div>
             </div>

             {/* Content Area */}
             <div className="flex-1 pb-12">
                {/* Description - Visible on Mobile & Desktop now */}
                <div className={`block p-4 md:p-8 space-y-6 max-w-4xl mx-auto`}>
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Over dit boek</h3>
                        <p className="text-gray-600 leading-relaxed text-sm md:text-base mb-6">
                            {book.description}
                        </p>
                        <div className="flex items-center space-x-2 text-gray-500 text-sm bg-gray-50 p-3 rounded-lg inline-flex">
                            <Mic2 size={16} />
                            <span>Voorgelezen door de Auteur</span>
                        </div>
                    </div>
                </div>

                {/* Mobile Chapters List - Always visible on mobile below description */}
                <div className={`block lg:hidden bg-white`}>
                    {renderChapters(true)}
                </div>
             </div>
          </div>

          {/* Desktop Sidebar (Chapters) */}
          <div className="hidden lg:flex w-80 lg:w-96 border-l border-gray-100 flex-col shrink-0 bg-white">
              <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                  <h3 className="font-bold text-gray-900">Hoofdstukken & Tracks</h3>
              </div>
              {renderChapters(false)}
          </div>
      </div>
    </div>
  );
};
