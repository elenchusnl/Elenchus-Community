
import React, { useState, useEffect } from 'react';
import { eventService } from '../services/eventService';
import { Clock, Users, Video, MapPin, Check, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Event } from '../types';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/FirebaseProvider';

export const Calendar: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [events, setEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');

  useEffect(() => {
    const unsubscribe = eventService.subscribeAll((updatedEvents) => {
      setEvents(updatedEvents);
    });
    return () => unsubscribe();
  }, []);

  const handleRSVP = async (eventId: string, isRegistered: boolean) => {
    if (!user) return;
    
    try {
      if (isRegistered) {
        await eventService.unregister(eventId, user.id);
      } else {
        await eventService.register(eventId, user.id);
      }
    } catch (error) {
      console.error("Error updating RSVP:", error);
      alert("Er is een fout opgetreden bij het aanmelden.");
    }
  };

  const handleAddEvent = () => {
    navigate('/calendar/new');
  };

  const handleEditEvent = (eventId: string) => {
    navigate(`/calendar/edit/${eventId}`);
  };

  const handleDeleteEvent = async (eventId: string, title: string) => {
    if(window.confirm(`Weet je zeker dat je "${title}" wilt verwijderen?`)) {
        try {
            await eventService.delete(eventId);
        } catch (error) {
            console.error("Error deleting event:", error);
            alert("Er is een fout opgetreden bij het verwijderen.");
        }
    }
  };

  // Helper function to parse Dutch date strings (e.g., "24 okt") into a sortable value
  const parseDateValue = (dateStr: string) => {
    const months: {[key: string]: number} = {
        'jan': 0, 'feb': 1, 'mrt': 2, 'apr': 3, 'mei': 4, 'jun': 5,
        'jul': 6, 'aug': 7, 'sep': 8, 'okt': 9, 'nov': 10, 'dec': 11
    };
    
    try {
        const parts = dateStr.trim().split(' ');
        if (parts.length < 2) return 0;
        
        const day = parseInt(parts[0], 10);
        // Get month string, handle full names or abbr (okt vs oktober)
        const monthStr = parts[1].toLowerCase().substring(0, 3); 
        const month = months[monthStr] !== undefined ? months[monthStr] : 0;
        
        // Create date object (assuming current year for sorting relative to each other)
        return new Date(new Date().getFullYear(), month, day).getTime();
    } catch (e) {
        return 0;
    }
  };

  const filteredEvents = events
    .filter(event => {
        if (filter === 'all') return true;
        if (filter === 'online') return event.type === 'Zoom';
        if (filter === 'offline') return event.type === 'Live' || event.type === 'Meetup';
        return true;
    })
    .sort((a, b) => parseDateValue(a.date) - parseDateValue(b.date));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Kalender</h1>
            <p className="text-gray-500 mt-1">Aankomende workshops, Q&A's en community bijeenkomsten.</p>
        </div>
        
        <div className="flex items-center gap-4">
            {/* Filter Buttons */}
            <div className="flex p-1 bg-gray-100 rounded-lg">
                {[
                    { key: 'all', label: 'Alles' },
                    { key: 'online', label: 'Online' },
                    { key: 'offline', label: 'Offline' }
                ].map((f) => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key as any)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            filter === f.key 
                            ? 'bg-white text-gray-900 shadow-sm' 
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {isAdmin && (
                 <Button onClick={handleAddEvent} size="sm" className="flex items-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                     <Plus size={18} className="mr-2" />
                     Nieuw Event
                 </Button>
             )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden min-h-[400px]">
        {filteredEvents.length > 0 ? (
            <div className="divide-y divide-gray-100">
            {filteredEvents.map((event) => {
                const isRegistered = user ? event.attendeeIds?.includes(user.id) : false;
                return (
                <div key={event.id} className="p-6 flex flex-col md:flex-row md:items-start justify-between hover:bg-gray-50 transition-colors group relative">
                    
                    <div className="flex items-start space-x-6">
                        {/* Date Box */}
                        <div className={`flex-shrink-0 rounded-xl w-16 h-16 flex flex-col items-center justify-center border transition-colors ${
                            isRegistered 
                            ? 'bg-elenchus-green text-white border-elenchus-green' 
                            : 'bg-elenchus-light text-elenchus-green border-green-100'
                        }`}>
                            <span className="text-xs font-bold uppercase tracking-wider opacity-80">{event.date.split(' ')[1]}</span>
                            <span className="text-2xl font-bold">{event.date.split(' ')[0]}</span>
                        </div>
                        
                        {/* Event Details */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-elenchus-green transition-colors">{event.title}</h3>
                            <p className="text-gray-500 text-sm mb-3 max-w-xl">{event.description}</p>
                            
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center">
                                    <Clock size={16} className="mr-1.5" />
                                    {event.time}
                                </div>
                                <div className="flex items-center">
                                    {event.type === 'Zoom' ? <Video size={16} className="mr-1.5" /> : <MapPin size={16} className="mr-1.5" />}
                                    {event.type}
                                </div>
                                <div className="flex items-center">
                                    <Users size={16} className="mr-1.5" />
                                    {event.attendees} aanwezig
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 md:mt-0 flex flex-col items-end gap-3 self-start md:self-center">
                        <Button 
                            size="sm" 
                            variant={isRegistered ? "secondary" : "primary"}
                            onClick={() => handleRSVP(event.id, !!isRegistered)}
                            className={`min-w-[100px] transition-all ${isRegistered ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}`}
                        >
                            {isRegistered ? (
                                <>
                                    <Check size={16} className="mr-2" />
                                    Aanwezig
                                </>
                            ) : (
                                "Aanmelden"
                            )}
                        </Button>

                        {isAdmin && (
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => handleEditEvent(event.id)}
                                    className="p-1.5 text-gray-400 hover:text-elenchus-green hover:bg-green-50 rounded transition-colors"
                                    title="Bewerken"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button 
                                    onClick={() => handleDeleteEvent(event.id, event.title)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                    title="Verwijderen"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            );})}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <p>Geen evenementen gevonden met dit filter.</p>
                <Button variant="ghost" className="mt-2" onClick={() => setFilter('all')}>Filters wissen</Button>
            </div>
        )}
        
        {/* Footer */}
        {filteredEvents.length > 0 && (
            <div className="p-6 text-center text-sm text-gray-500 border-t border-gray-50 bg-gray-50/30">
                Synchroniseer deze evenementen met je Google Calendar of Outlook.
            </div>
        )}
      </div>
    </div>
  );
};
