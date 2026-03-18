
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LivestreamRecording } from '../types';
import { livestreamService } from '../services/livestreamService';
import { Button } from '../components/Button';
import { ArrowLeft, Save, Calendar as CalendarIcon, Clock, Image as ImageIcon, Eye, Video } from 'lucide-react';

export const LivestreamEditor: React.FC = () => {
  const navigate = useNavigate();
  const { recordingId } = useParams<{ recordingId: string }>();
  const isEditing = !!recordingId;

  const [formData, setFormData] = useState<Partial<LivestreamRecording>>({
    title: '',
    date: '',
    duration: '',
    thumbnail: '',
    videoUrl: '',
    views: 0
  });

  useEffect(() => {
    const fetchRecording = async () => {
      if (isEditing && recordingId) {
        const recording = await livestreamService.getRecordingById(recordingId);
        if (recording) {
          setFormData(recording);
        } else {
          navigate('/livestream');
        }
      }
    };
    fetchRecording();
  }, [isEditing, recordingId, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'views' ? parseInt(value, 10) : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date || !formData.duration || !formData.thumbnail) {
      alert("Vul in ieder geval titel, datum, duur en thumbnail URL in.");
      return;
    }

    try {
      if (isEditing && recordingId) {
        await livestreamService.updateRecording(recordingId, formData);
        alert("Uitzending succesvol bijgewerkt!");
      } else {
        await livestreamService.createRecording(formData as LivestreamRecording);
        alert("Nieuwe uitzending toegevoegd!");
      }
      navigate('/livestream');
    } catch (error) {
      console.error("Error saving recording:", error);
      alert("Er is een fout opgetreden bij het opslaan.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/livestream')} className="text-gray-500 hover:text-gray-900 flex items-center">
          <ArrowLeft size={20} className="mr-2" /> Terug naar Livestream
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Uitzending Bewerken' : 'Nieuwe Uitzending'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-soft border border-gray-100 space-y-6">
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titel</label>
          <input 
            type="text" 
            name="title"
            value={formData.title} 
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
            placeholder="bv. Community Q&A"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Datum</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    name="date"
                    value={formData.date} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                    placeholder="bv. 15 mrt"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duur</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    name="duration"
                    value={formData.duration} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                    placeholder="bv. 45:20"
                />
              </div>
            </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
          <div className="relative">
            <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              name="thumbnail"
              value={formData.thumbnail} 
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
              placeholder="https://images.unsplash.com/..."
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Video URL (MP4 of YouTube)</label>
          <div className="relative">
            <Video className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              name="videoUrl"
              value={formData.videoUrl} 
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
              placeholder="bv. https://www.youtube.com/watch?v=... of https://example.com/video.mp4"
            />
          </div>
          <p className="mt-1 text-xs text-gray-500 italic">Voeg hier de link naar het MP4-bestand of de YouTube-video toe.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Views</label>
          <div className="relative">
            <Eye className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="number" 
              name="views"
              value={formData.views} 
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" className="flex items-center shadow-xl">
             <Save size={20} className="mr-2" />
             {isEditing ? 'Opslaan' : 'Toevoegen'}
          </Button>
        </div>
      </form>
    </div>
  );
};
