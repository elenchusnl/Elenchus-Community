
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Event } from '../types';
import { eventService } from '../services/eventService';
import { Button } from '../components/Button';
import { ArrowLeft, Save, Calendar as CalendarIcon, Clock, MapPin, Video } from 'lucide-react';

export const EventEditor: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId: string }>();
  const isEditing = !!eventId;

  const [formData, setFormData] = useState<Partial<Event>>({
    title: '',
    description: '',
    date: '',
    time: '',
    type: 'Zoom',
    attendees: 0
  });

  useEffect(() => {
    const fetchEvent = async () => {
      if (isEditing && eventId) {
        const event = await eventService.getById(eventId);
        if (event) {
          setFormData(event);
        } else {
          navigate('/calendar');
        }
      }
    };
    fetchEvent();
  }, [isEditing, eventId, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date || !formData.time) {
      alert("Vul in ieder geval titel, datum en tijd in.");
      return;
    }

    try {
      if (isEditing && eventId) {
        await eventService.update(eventId, formData);
        alert("Evenement succesvol bijgewerkt!");
      } else {
        await eventService.create(formData as Event);
        alert("Nieuw evenement aangemaakt!");
      }
      navigate('/calendar');
    } catch (error) {
      console.error("Error saving event:", error);
      alert("Er is een fout opgetreden bij het opslaan.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/calendar')} className="text-gray-500 hover:text-gray-900 flex items-center">
          <ArrowLeft size={20} className="mr-2" /> Terug naar kalender
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Evenement Bewerken' : 'Nieuw Evenement'}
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
            placeholder="bv. Wekelijkse Q&A"
          />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Beschrijving</label>
            <textarea 
              name="description"
              value={formData.description} 
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none resize-none"
              placeholder="Wat gaan we doen?"
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Datum (Tekst)</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    name="date"
                    value={formData.date} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                    placeholder="bv. 24 okt"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Formaat: DD MMM (bv. 24 okt)</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tijd</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    name="time"
                    value={formData.time} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                    placeholder="bv. 19:00 CET"
                />
              </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type Evenement</label>
                <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        {formData.type === 'Zoom' ? <Video size={18} /> : <MapPin size={18} />}
                    </div>
                    <select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none appearance-none bg-white"
                    >
                        <option value="Zoom">Zoom (Online)</option>
                        <option value="Live">Live (Fysiek)</option>
                        <option value="Meetup">Meetup (Informeel)</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Huidige Deelnemers</label>
                <input 
                    type="number" 
                    name="attendees"
                    value={formData.attendees} 
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
                />
            </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" className="flex items-center shadow-xl">
             <Save size={20} className="mr-2" />
             {isEditing ? 'Opslaan' : 'Aanmaken'}
          </Button>
        </div>
      </form>
    </div>
  );
};
