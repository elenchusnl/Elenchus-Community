
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Search, User as UserIcon, Send, ArrowLeft, Plus, Lock } from 'lucide-react';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  doc, 
  updateDoc, 
  getDocs,
  setDoc,
  getDoc,
  increment
} from 'firebase/firestore';
import { useAuth } from '../components/FirebaseProvider';
import { useNavigate } from 'react-router-dom';
import { Conversation, Message, User } from '../types';

export const Messages: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const hasMembership = user?.membershipLevel !== 'none' || user?.role === 'admin';
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showUserList, setShowUserList] = useState(false);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    // Listen for conversations
    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.id),
      orderBy('lastTimestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const convs: Conversation[] = [];
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data() as Conversation;
        const otherUserId = data.participants.find(p => p !== user.id);
        
        if (otherUserId) {
          // Fetch other user's info
          const userDoc = await getDoc(doc(db, 'users', otherUserId));
          if (userDoc.exists()) {
            data.otherUser = userDoc.data() as User;
          }
        }
        
        convs.push({ ...data, id: docSnap.id });
      }
      setConversations(convs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!selectedConversation || !user) {
      setMessages([]);
      return;
    }

    // Mark as read
    const markAsRead = async () => {
      const convRef = doc(db, 'conversations', selectedConversation.id);
      await updateDoc(convRef, {
        [`unreadCount.${user.id}`]: 0
      });
    };
    markAsRead();

    // Listen for messages
    const q = query(
      collection(db, 'conversations', selectedConversation.id, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Message[];
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedConversation, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || !user) return;

    const text = newMessage.trim();
    setNewMessage('');

    const otherUserId = selectedConversation.participants.find(p => p !== user.id);
    if (!otherUserId) return;

    try {
      // Add message
      await addDoc(collection(db, 'conversations', selectedConversation.id, 'messages'), {
        senderId: user.id,
        text,
        timestamp: serverTimestamp(),
        read: false
      });

      // Update conversation
      await updateDoc(doc(db, 'conversations', selectedConversation.id), {
        lastMessage: text,
        lastTimestamp: serverTimestamp(),
        [`unreadCount.${otherUserId}`]: increment(1)
      });
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const startConversation = async (otherUser: User) => {
    if (!user) return;

    // Check if conversation already exists
    const existing = conversations.find(c => c.participants.includes(otherUser.id));
    if (existing) {
      setSelectedConversation(existing);
      setShowUserList(false);
      return;
    }

    // Create new conversation
    const convId = [user.id, otherUser.id].sort().join('_');
    const convRef = doc(db, 'conversations', convId);
    
    const convData = {
      id: convId,
      participants: [user.id, otherUser.id],
      lastTimestamp: serverTimestamp(),
      unreadCount: {
        [user.id]: 0,
        [otherUser.id]: 0
      }
    };

    await setDoc(convRef, convData);
    setSelectedConversation({ ...convData, otherUser } as Conversation);
    setShowUserList(false);
  };

  const fetchUsers = async () => {
    if (!user) return;
    const q = query(collection(db, 'users'), where('id', '!=', user.id));
    const snapshot = await getDocs(q);
    const users = snapshot.docs.map(doc => doc.data() as User);
    setAllUsers(users);
    setShowUserList(true);
  };

  const filteredConversations = conversations.filter(c => 
    c.otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectConversation = (conv: Conversation) => {
    if (hasMembership) {
      setSelectedConversation(conv);
    } else {
      navigate('/membership');
    }
  };

  const handleNewMessage = () => {
    if (hasMembership) {
      fetchUsers();
    } else {
      navigate('/membership');
    }
  };

  if (selectedConversation && (window.innerWidth < 768 || selectedConversation)) {
    // Mobile active chat view or desktop active chat view
  }

  return (
    <div className="h-[calc(100vh-12rem)] md:h-[calc(100vh-8rem)] bg-white rounded-3xl shadow-soft border border-gray-100 overflow-hidden flex">
      {/* Sidebar / List */}
      <div className={`w-full md:w-80 border-r border-gray-50 flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-50 space-y-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-gray-900">Berichten</h1>
            <button 
              onClick={handleNewMessage}
              className="p-2 bg-elenchus-light text-elenchus-green rounded-full hover:bg-elenchus-green/20 transition-colors relative"
            >
              <Plus size={20} />
              {!hasMembership && (
                <div className="absolute -top-1 -right-1 bg-black/60 text-white p-0.5 rounded-full">
                  <Lock size={10} />
                </div>
              )}
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Zoek gesprek..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-elenchus-green/30"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-elenchus-green"></div>
            </div>
          ) : filteredConversations.length > 0 ? (
            filteredConversations.map((conv) => (
              <div 
                key={conv.id} 
                onClick={() => handleSelectConversation(conv)}
                className={`p-4 flex items-center space-x-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedConversation?.id === conv.id ? 'bg-elenchus-light' : ''} relative`}
              >
                {!hasMembership && (
                  <div className="absolute top-2 right-2 text-gray-400">
                    <Lock size={12} />
                  </div>
                )}
                <div className="relative shrink-0">
                  <img src={conv.otherUser?.avatar || 'https://picsum.photos/seed/user/100/100'} alt="" className="w-12 h-12 rounded-full object-cover" />
                  {conv.unreadCount && conv.unreadCount[user?.id || ''] > 0 && (
                    <span className="absolute -top-1 -right-1 bg-elenchus-green text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                      {conv.unreadCount[user?.id || '']}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-bold text-gray-900 truncate text-sm">{conv.otherUser?.name || 'Lid'}</h3>
                    <span className="text-[10px] text-gray-400">
                      {conv.lastTimestamp?.toDate ? conv.lastTimestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <p className={`text-xs truncate ${conv.unreadCount && conv.unreadCount[user?.id || ''] > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                    {conv.lastMessage || 'Start een gesprek'}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500 text-sm">Geen gesprekken gevonden.</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={`flex-1 flex flex-col bg-gray-50/30 ${!selectedConversation ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
        {selectedConversation ? (
          <>
            {/* Header */}
            <div className="p-4 bg-white border-b border-gray-50 flex items-center space-x-3">
              <button onClick={() => setSelectedConversation(null)} className="md:hidden text-gray-600">
                <ArrowLeft size={20} />
              </button>
              <img src={selectedConversation.otherUser?.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
              <div>
                <h2 className="font-bold text-gray-900 text-sm">{selectedConversation.otherUser?.name}</h2>
                <p className="text-[10px] text-elenchus-green font-medium uppercase tracking-wide">Online</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.senderId === user?.id ? 'bg-elenchus-green text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none shadow-sm'}`}>
                    {msg.text}
                    <div className={`text-[10px] mt-1 ${msg.senderId === user?.id ? 'text-white/70 text-right' : 'text-gray-400'}`}>
                      {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-50 flex items-center space-x-3">
              <input 
                type="text" 
                placeholder="Typ een bericht..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-elenchus-green/30"
              />
              <button 
                type="submit"
                disabled={!newMessage.trim()}
                className="p-2 bg-elenchus-green text-white rounded-xl disabled:opacity-50 hover:bg-elenchus-green-dark transition-colors"
              >
                <Send size={20} />
              </button>
            </form>
          </>
        ) : (
          <div className="text-center space-y-4 max-w-xs">
            <div className="w-16 h-16 bg-elenchus-light text-elenchus-green rounded-full flex items-center justify-center mx-auto">
              <MessageSquare size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Jouw Berichten</h2>
            <p className="text-gray-500 text-sm">Selecteer een gesprek of start een nieuwe om te beginnen met chatten.</p>
            <button 
              onClick={handleNewMessage}
              className="px-6 py-2 bg-elenchus-green text-white rounded-xl font-bold text-sm hover:bg-elenchus-green-dark transition-colors flex items-center justify-center mx-auto gap-2"
            >
              {!hasMembership && <Lock size={14} />}
              Nieuw Bericht
            </button>
          </div>
        )}
      </div>

      {/* User List Modal */}
      {showUserList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-gray-50 flex justify-between items-center">
              <h2 className="font-bold text-gray-900">Nieuw Gesprek</h2>
              <button onClick={() => setShowUserList(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 bg-gray-50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Zoek leden..." 
                  className="w-full pl-9 pr-3 py-2 bg-white border border-gray-100 rounded-xl text-sm focus:outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {allUsers.map((u) => (
                <div 
                  key={u.id} 
                  onClick={() => startConversation(u)}
                  className="p-3 flex items-center space-x-3 hover:bg-gray-50 rounded-2xl cursor-pointer transition-colors"
                >
                  <img src={u.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.role === 'admin' ? 'Beheerder' : 'Lid'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const X = ({ size, className }: { size?: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
  </svg>
);
