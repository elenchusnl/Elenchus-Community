
import React, { useState, useEffect } from 'react';
import { audiobookService } from '../services/audiobookService';
import { Audiobook } from '../types';
import { PlayCircle, Lock, Headphones, Clock, Plus, Edit2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { useAuth } from '../components/FirebaseProvider';

export const Audiobooks: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isPremium = user?.membershipLevel === 'premium' || user?.membershipLevel === 'diamond' || isAdmin;
  const [books, setBooks] = useState<Audiobook[]>([]);

  useEffect(() => {
    // Subscribe to real-time updates from Firestore
    const unsubscribe = audiobookService.subscribeAll((updatedBooks) => {
      setBooks(updatedBooks);
    });

    return () => unsubscribe();
  }, []);

  const handleBookClick = (bookId: string) => {
    if (isPremium) {
      navigate(`/audiobooks/${bookId}`);
    } else {
      navigate('/membership');
    }
  };

  const handleAddBook = () => {
    navigate('/audiobooks/new');
  };

  const handleEditBook = (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    navigate(`/audiobooks/edit/${bookId}`);
  };

  const handleDeleteBook = async (e: React.MouseEvent, bookId: string, title: string) => {
    e.stopPropagation();
    if(window.confirm(`Weet je zeker dat je "${title}" wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`)) {
        try {
            await audiobookService.delete(bookId);
            // List will auto-update via onSnapshot
        } catch (error) {
            console.error("Error deleting book:", error);
            alert("Er is een fout opgetreden bij het verwijderen van het boek.");
        }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
         <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Luisterboeken</h1>
            <p className="text-gray-500 mt-1">Diep leren voor onderweg, tijdens het wandelen of in stilte.</p>
         </div>
         <div className="flex items-center gap-4">
             <div className="text-sm text-gray-500 hidden sm:block">
                 <span className="font-semibold text-elenchus-green">{books.length}</span> Titels Beschikbaar
             </div>
             {isAdmin && (
                 <Button onClick={handleAddBook} size="sm" className="flex items-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                     <Plus size={18} className="mr-2" />
                     Nieuw Boek
                 </Button>
             )}
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((book) => (
          <div 
            key={book.id} 
            onClick={() => handleBookClick(book.id)}
            className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden flex flex-col hover:shadow-lg transition-shadow duration-300 cursor-pointer group relative"
          >
            {!isPremium && (
              <div className="absolute top-3 left-3 z-10 bg-black/60 backdrop-blur-sm text-white p-2 rounded-full shadow-lg">
                <Lock size={16} />
              </div>
            )}
            {isAdmin && (
                <div className="absolute top-3 right-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={(e) => handleEditBook(e, book.id)}
                        className="bg-white/90 p-2 rounded-full text-gray-600 hover:text-elenchus-green hover:bg-white shadow-sm backdrop-blur-sm transition-colors"
                        title="Bewerken"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button 
                        onClick={(e) => handleDeleteBook(e, book.id, book.title)}
                        className="bg-white/90 p-2 rounded-full text-gray-600 hover:text-red-500 hover:bg-white shadow-sm backdrop-blur-sm transition-colors"
                        title="Verwijderen"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )}

            <div className="relative aspect-square bg-gray-200 overflow-hidden">
                <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                
                {/* Overlay Badge */}
                {book.progress === 100 && (
                  <div className="absolute top-4 left-4 bg-elenchus-green text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm z-0">
                    Voltooid
                  </div>
                )}
                
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center text-elenchus-green shadow-lg">
                        <PlayCircle size={32} className="ml-1" />
                    </div>
                </div>
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-elenchus-green transition-colors leading-tight">{book.title}</h3>
              <p className="text-sm font-medium text-gray-500 mb-3">door {book.author}</p>
              
              <p className="text-gray-500 text-sm leading-relaxed mb-6 flex-1 line-clamp-2">{book.description}</p>
              
              {/* Stats Row */}
              <div className="flex items-center space-x-4 mb-6 text-xs font-medium text-gray-400">
                 <div className="flex items-center">
                    <Clock size={14} className="mr-1.5" />
                    {book.totalDuration}
                 </div>
                 <div className="flex items-center">
                    <Headphones size={14} className="mr-1.5" />
                    {book.listeners} Luisteraars
                 </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-gray-500">
                  <span>Voortgang</span>
                  <span>{book.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-elenchus-green h-full rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${book.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-center">
                 {book.progress > 0 ? (
                     <span className="flex items-center text-elenchus-green font-medium text-sm">
                         Verder Luisteren
                     </span>
                 ) : (
                     <span className="flex items-center text-gray-600 font-medium text-sm group-hover:text-gray-900">
                         Start met Luisteren
                     </span>
                 )}
              </div>
            </div>
          </div>
        ))}

        {/* Locked Placeholder */}
        <div className="bg-gray-50 rounded-2xl border border-dashed border-gray-300 flex flex-col items-center justify-center p-8 text-center opacity-70 min-h-[400px]">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4 text-gray-400">
                <Lock size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-600 mb-1">Binnenkort</h3>
            <p className="text-sm text-gray-400">Meer titels volgende maand</p>
            {isAdmin && (
                <button onClick={handleAddBook} className="mt-4 text-xs font-bold text-elenchus-green hover:underline">
                    + Voeg titel toe
                </button>
            )}
        </div>
      </div>
    </div>
  );
};
