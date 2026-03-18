
import React, { useState, useEffect } from 'react';
import { audiobookService } from '../services/audiobookService';
import { eventService } from '../services/eventService';
import { PlayCircle, Headphones, TrendingUp, MessageSquare, Clock, Sparkles, Calendar as CalendarIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Audiobook, Post, Event } from '../types';
import { useAuth } from '../components/FirebaseProvider';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, where, Timestamp } from 'firebase/firestore';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [books, setBooks] = useState<Audiobook[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = audiobookService.subscribeAll((updatedBooks) => {
      setBooks(updatedBooks);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = eventService.subscribeAll((updatedEvents) => {
      setEvents(updatedEvents);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('timestamp', 'desc'), limit(10));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Post[];
      setPosts(fetchedPosts);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching dashboard posts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter audiobooks that have progress but aren't started or are just started
  const activeBooks = books.filter(c => c.progress > 0 && c.progress < 100);
  const completedBooks = books.filter(c => c.progress === 100);
  
  // Get user's posts
  const myPosts = posts.filter(p => p.authorId === user?.id);
  
  // Get events user is registered for
  const myEvents = events.filter(e => user && e.attendeeIds?.includes(user.id));
  
  // Get latest community activity (excluding user's own)
  const recentActivity = posts.filter(p => p.authorId !== user?.id).slice(0, 3);

  const formatTimestamp = (ts: any) => {
    if (!ts) return 'Zojuist';
    if (ts instanceof Timestamp) {
      const date = ts.toDate();
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      
      if (diff < 60000) return 'Zojuist';
      if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}u`;
      return date.toLocaleDateString('nl-NL');
    }
    return 'Zojuist';
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
           Welkom terug, {user?.name.split(' ')[0]}
        </h1>
        <p className="text-gray-500 mt-1">Hier is wat er vandaag gebeurt in jouw netwerk.</p>
      </div>

      {/* Continue Listening & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Verder Luisteren</h2>
              <button onClick={() => navigate('/audiobooks')} className="text-sm font-medium text-elenchus-green hover:underline">Bekijk Bibliotheek</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeBooks.length > 0 ? activeBooks.map(book => (
                   <div 
                      key={book.id} 
                      onClick={() => navigate(`/audiobooks/${book.id}`)}
                      className="bg-white p-4 rounded-2xl shadow-soft border border-gray-100 flex items-center space-x-4 cursor-pointer hover:bg-gray-50 transition-colors group"
                   >
                      <div className="w-16 h-16 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                          <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 truncate group-hover:text-elenchus-green transition-colors">{book.title}</h3>
                          <p className="text-xs text-gray-500 mb-2">door {book.author}</p>
                          <div className="flex items-center space-x-3">
                              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                  <div className="bg-elenchus-green h-full rounded-full" style={{ width: `${book.progress}%` }}></div>
                              </div>
                              <span className="text-xs font-bold text-gray-500">{book.progress}%</span>
                          </div>
                      </div>
                      <div className="flex-shrink-0 text-gray-300 group-hover:text-elenchus-green">
                          <PlayCircle size={28} />
                      </div>
                   </div>
              )) : (
                  <div className="col-span-2 bg-gray-50 rounded-2xl p-8 text-center border border-dashed border-gray-200">
                      <p className="text-gray-500">Je hebt nog geen actieve boeken.</p>
                      <button onClick={() => navigate('/audiobooks')} className="mt-2 text-elenchus-green font-bold text-sm">Blader door Bibliotheek</button>
                  </div>
              )}
            </div>
        </section>

        <section>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Mijn Events</h2>
              <button onClick={() => navigate('/calendar')} className="text-sm font-medium text-elenchus-green hover:underline">Kalender</button>
            </div>
            <div className="space-y-4">
                {myEvents.length > 0 ? myEvents.map(event => (
                    <div key={event.id} className="bg-white p-4 rounded-2xl shadow-soft border border-gray-100 flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-elenchus-light text-elenchus-green flex flex-col items-center justify-center border border-green-100 flex-shrink-0">
                            <span className="text-[10px] font-bold uppercase leading-none">{event.date.split(' ')[1]}</span>
                            <span className="text-sm font-bold leading-none mt-0.5">{event.date.split(' ')[0]}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-bold text-gray-900 truncate">{event.title}</h3>
                            <p className="text-[10px] text-gray-500">{event.time} • {event.type}</p>
                        </div>
                    </div>
                )) : (
                    <div className="bg-gray-50 rounded-2xl p-6 text-center border border-dashed border-gray-200">
                        <p className="text-xs text-gray-500">Geen geplande events.</p>
                        <button onClick={() => navigate('/calendar')} className="mt-1 text-elenchus-green font-bold text-[10px]">Bekijk Kalender</button>
                    </div>
                )}
            </div>
        </section>
      </div>

      {/* Activity Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Community Highlights */}
          <section>
             <h2 className="text-xl font-bold text-gray-900 mb-4">Community Hoogtepunten</h2>
             <div className="space-y-4">
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-elenchus-green"></div>
                  </div>
                ) : recentActivity.length > 0 ? recentActivity.map(post => (
                    <div key={post.id} className="bg-white p-5 rounded-2xl shadow-soft border border-gray-100 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between mb-2">
                             <div className="flex items-center space-x-2">
                                <img src={post.authorAvatar} className="w-6 h-6 rounded-full" />
                                <span className="text-xs font-bold text-gray-700">{post.authorName}</span>
                                <span className="text-xs text-gray-400">• {post.category}</span>
                             </div>
                             <span className="text-xs text-gray-400">{formatTimestamp(post.timestamp)}</span>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{post.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{post.content}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-400">
                            <span className="flex items-center"><TrendingUp size={12} className="mr-1" /> {post.likes} likes</span>
                            <span className="flex items-center"><MessageSquare size={12} className="mr-1" /> {post.comments} reacties</span>
                        </div>
                    </div>
                )) : (
                  <div className="bg-gray-50 rounded-2xl p-8 text-center border border-dashed border-gray-200">
                    <p className="text-gray-500 text-sm">Geen recente activiteit.</p>
                  </div>
                )}
             </div>
          </section>

          {/* My Contributions */}
          <section>
             <h2 className="text-xl font-bold text-gray-900 mb-4">Jouw Bijdragen</h2>
             <div className="space-y-4">
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-elenchus-green"></div>
                  </div>
                ) : myPosts.length > 0 ? myPosts.map(post => (
                    <div key={post.id} className="bg-white p-5 rounded-2xl shadow-soft border border-gray-100 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between mb-2">
                            <span className="bg-green-50 text-elenchus-green px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
                                Gepubliceerd
                            </span>
                            <span className="text-xs text-gray-400 flex items-center">
                                <Clock size={12} className="mr-1" /> {formatTimestamp(post.timestamp)}
                            </span>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-1">{post.title}</h3>
                        <div className="flex items-center space-x-4 mt-3 pt-3 border-t border-gray-50">
                            <div className="flex items-center text-xs font-medium text-gray-500">
                                {post.likes} Likes
                            </div>
                            <div className="flex items-center text-xs font-medium text-gray-500">
                                {post.comments} Reacties
                            </div>
                            <button onClick={() => navigate('/community')} className="text-xs text-elenchus-green font-bold ml-auto hover:underline">Bekijk Post</button>
                        </div>
                    </div>
                )) : (
                     <div className="bg-gray-50 rounded-2xl p-8 text-center border border-dashed border-gray-200">
                        <p className="text-gray-500 text-sm">Je hebt nog niets geplaatst.</p>
                        <button onClick={() => navigate('/community')} className="mt-2 text-elenchus-green font-bold text-sm">Maak je eerste bericht</button>
                    </div>
                )}
             </div>
          </section>
      </div>
    </div>
  );
};
