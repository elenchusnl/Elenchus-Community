
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Audiobook, Chapter, Track } from '../types';
import { audiobookService } from '../services/audiobookService';
import { Button } from '../components/Button';
import { ArrowLeft, Plus, Trash2, Save, GripVertical, Upload, Image as ImageIcon, Music } from 'lucide-react';

export const AudiobookEditor: React.FC = () => {
  const navigate = useNavigate();
  const { bookId } = useParams<{ bookId: string }>();
  const isEditing = !!bookId;

  // Refs for file inputs
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Audiobook>>({
    title: '',
    author: '',
    description: '',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800',
    progress: 0,
    totalDuration: '0u 0m',
    listeners: 0,
    chapters: []
  });

  useEffect(() => {
    const fetchBook = async () => {
      if (isEditing && bookId) {
        const book = await audiobookService.getById(bookId);
        if (book) {
          setFormData(book);
        } else {
          navigate('/audiobooks');
        }
      }
    };
    fetchBook();
  }, [isEditing, bookId, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- File Upload Handlers ---

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type (JPG)
      if (!file.type.includes('jpeg') && !file.type.includes('jpg')) {
        alert('Upload alstublieft een JPG bestand.');
        return;
      }
      const url = URL.createObjectURL(file);
      setFormData({ ...formData, coverImage: url });
    }
  };

  const handleTrackUpload = (e: React.ChangeEvent<HTMLInputElement>, chapterId: string, trackId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create Object URL for playback
      const audioUrl = URL.createObjectURL(file);
      
      // Auto-calculate duration
      const audio = new Audio(audioUrl);
      audio.onloadedmetadata = () => {
        const minutes = Math.floor(audio.duration / 60);
        const seconds = Math.floor(audio.duration % 60);
        const durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        // Update both URL and Duration
        setFormData(prev => {
            const newChapters = (prev.chapters || []).map(c => 
                c.id === chapterId ? {
                  ...c,
                  tracks: c.tracks.map(t => t.id === trackId ? { ...t, audioUrl: audioUrl, duration: durationStr } : t)
                } : c
            );
            return { ...prev, chapters: newChapters };
        });
      };
      
      // Fallback update if metadata fails (just url)
      setFormData(prev => {
        const newChapters = (prev.chapters || []).map(c => 
            c.id === chapterId ? {
              ...c,
              tracks: c.tracks.map(t => t.id === trackId ? { ...t, audioUrl: audioUrl } : t)
            } : c
        );
        return { ...prev, chapters: newChapters };
      });
    }
  };

  // --- Chapter & Track Management ---

  const addChapter = () => {
    const newChapter: Chapter = {
      id: Date.now().toString(),
      title: 'Nieuw Hoofdstuk',
      tracks: []
    };
    setFormData({
      ...formData,
      chapters: [...(formData.chapters || []), newChapter]
    });
  };

  const removeChapter = (chapterId: string) => {
    setFormData({
      ...formData,
      chapters: (formData.chapters || []).filter(c => c.id !== chapterId)
    });
  };

  const updateChapterTitle = (chapterId: string, title: string) => {
    setFormData({
      ...formData,
      chapters: (formData.chapters || []).map(c => 
        c.id === chapterId ? { ...c, title } : c
      )
    });
  };

  const addTrack = (chapterId: string) => {
    const newTrack: Track = {
      id: Date.now().toString(),
      title: 'Nieuwe Track',
      duration: '00:00',
      isCompleted: false,
      isLocked: false
    };

    setFormData({
      ...formData,
      chapters: (formData.chapters || []).map(c => 
        c.id === chapterId ? { ...c, tracks: [...c.tracks, newTrack] } : c
      )
    });
  };

  const removeTrack = (chapterId: string, trackId: string) => {
    setFormData({
      ...formData,
      chapters: (formData.chapters || []).map(c => 
        c.id === chapterId ? { ...c, tracks: c.tracks.filter(t => t.id !== trackId) } : c
      )
    });
  };

  const updateTrack = (chapterId: string, trackId: string, field: keyof Track, value: any) => {
    setFormData({
      ...formData,
      chapters: (formData.chapters || []).map(c => 
        c.id === chapterId ? {
          ...c,
          tracks: c.tracks.map(t => t.id === trackId ? { ...t, [field]: value } : t)
        } : c
      )
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title || !formData.author) {
      alert("Titel en auteur zijn verplicht");
      return;
    }

    try {
      if (isEditing && bookId) {
        await audiobookService.update(bookId, formData);
        alert("Boek succesvol bijgewerkt!");
      } else {
        await audiobookService.create(formData as Audiobook);
        alert("Nieuw boek aangemaakt!");
      }
      navigate('/audiobooks');
    } catch (error) {
      console.error("Error saving book:", error);
      alert("Er is een fout opgetreden bij het opslaan van het boek.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/audiobooks')} className="text-gray-500 hover:text-gray-900 flex items-center">
          <ArrowLeft size={20} className="mr-2" /> Terug naar overzicht
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Luisterboek Bewerken' : 'Nieuw Luisterboek'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Info */}
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-gray-100 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Algemene Informatie</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titel</label>
              <input 
                type="text" 
                name="title"
                value={formData.title} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                placeholder="bv. De Elenchus Methode"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Auteur</label>
              <input 
                type="text" 
                name="author"
                value={formData.author} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                placeholder="bv. Marcus Greene"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Beschrijving</label>
            <textarea 
              name="description"
              value={formData.description} 
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
              placeholder="Korte samenvatting van het boek..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cover Afbeelding</label>
              <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input 
                        type="text" 
                        name="coverImage"
                        value={formData.coverImage} 
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none pr-10"
                        placeholder="https://..."
                    />
                    {formData.coverImage && (
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded border border-gray-200 overflow-hidden">
                            <img src={formData.coverImage} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={coverInputRef}
                    accept="image/jpeg, image/jpg" 
                    className="hidden" 
                    onChange={handleCoverUpload}
                  />
                  <Button type="button" variant="secondary" onClick={() => coverInputRef.current?.click()} className="px-3">
                    <Upload size={18} />
                  </Button>
              </div>
              <p className="text-xs text-gray-400 mt-1">URL of upload een JPG bestand.</p>
            </div>
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Totale Duur (tekst)</label>
              <input 
                type="text" 
                name="totalDuration"
                value={formData.totalDuration} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                placeholder="bv. 4u 30m"
              />
            </div>
          </div>
        </div>

        {/* Content Builder */}
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-gray-100 space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <h2 className="text-lg font-bold text-gray-900">Inhoud (Hoofdstukken & Tracks)</h2>
            <Button type="button" size="sm" onClick={addChapter} variant="secondary">
              <Plus size={16} className="mr-2" /> Hoofdstuk Toevoegen
            </Button>
          </div>

          <div className="space-y-6">
            {(formData.chapters || []).map((chapter, cIndex) => (
              <div key={chapter.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="cursor-move text-gray-400"><GripVertical size={20} /></div>
                  <input 
                    type="text"
                    value={chapter.title}
                    onChange={(e) => updateChapterTitle(chapter.id, e.target.value)}
                    className="flex-1 font-bold text-gray-800 bg-transparent border-b border-gray-300 focus:border-elenchus-green outline-none px-2 py-1"
                    placeholder="Hoofdstuk Titel"
                  />
                  <button 
                    type="button" 
                    onClick={() => removeChapter(chapter.id)}
                    className="text-gray-400 hover:text-red-500 p-2"
                    title="Verwijder hoofdstuk"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="pl-8 space-y-3">
                  {chapter.tracks.map((track, tIndex) => (
                    <div key={track.id} className="flex items-center gap-3 bg-white p-3 rounded-lg shadow-sm">
                      <span className="text-xs text-gray-400 font-mono w-6">{tIndex + 1}.</span>
                      <input 
                        type="text"
                        value={track.title}
                        onChange={(e) => updateTrack(chapter.id, track.id, 'title', e.target.value)}
                        className="flex-1 text-sm text-gray-700 border border-transparent hover:border-gray-200 rounded px-2 py-1 focus:border-elenchus-green outline-none"
                        placeholder="Track Titel"
                      />
                      
                      {/* Audio File Upload */}
                      <label className={`cursor-pointer p-2 rounded hover:bg-gray-100 transition-colors ${track.audioUrl ? 'text-elenchus-green' : 'text-gray-400'}`} title="Upload MP3/WAV">
                        <input 
                            type="file" 
                            accept=".mp3, .wav, audio/mpeg, audio/wav" 
                            className="hidden"
                            onChange={(e) => handleTrackUpload(e, chapter.id, track.id)}
                        />
                        <Music size={18} />
                      </label>

                      <input 
                        type="text"
                        value={track.duration}
                        onChange={(e) => updateTrack(chapter.id, track.id, 'duration', e.target.value)}
                        className="w-20 text-sm text-gray-500 border border-transparent hover:border-gray-200 rounded px-2 py-1 focus:border-elenchus-green outline-none text-right"
                        placeholder="00:00"
                      />
                      <button 
                        type="button" 
                        onClick={() => removeTrack(chapter.id, track.id)}
                        className="text-gray-300 hover:text-red-500 p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  
                  <button 
                    type="button" 
                    onClick={() => addTrack(chapter.id)}
                    className="text-sm text-elenchus-green hover:text-green-700 font-medium flex items-center mt-2 px-3 py-1"
                  >
                    <Plus size={14} className="mr-1" /> Track Toevoegen
                  </button>
                </div>
              </div>
            ))}

            {(formData.chapters || []).length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">
                Nog geen hoofdstukken. Klik op "Hoofdstuk Toevoegen" om te beginnen.
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" className="flex items-center shadow-xl">
             <Save size={20} className="mr-2" />
             {isEditing ? 'Wijzigingen Opslaan' : 'Boek Publiceren'}
          </Button>
        </div>
      </form>
    </div>
  );
};
