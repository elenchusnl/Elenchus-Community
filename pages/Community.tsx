
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Heart, MoreHorizontal, Sparkles, Send, Pin, Image as ImageIcon, Video, X, Lock } from 'lucide-react';
import { PostComments } from '../components/PostComments';
import { Post } from '../types';
import { Button } from '../components/Button';
import { generatePostHelp } from '../services/geminiService';
import { db, auth } from '../firebase';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp, 
  Timestamp 
} from 'firebase/firestore';
import { useAuth } from '../components/FirebaseProvider';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
};

export const Community: React.FC = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'question'>('all');
  const [loading, setLoading] = useState(true);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  
  // Media Attachment State
  const [attachment, setAttachment] = useState<{type: 'image' | 'video', url: string} | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === 'admin';
  
  // Determine if the current user is allowed to post in the current view
  const canCreatePost = activeFilter === 'all' || (activeFilter === 'question' && isAdmin);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Post[];
      setPosts(fetchedPosts);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching posts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handlePost = async () => {
    if (!newPostContent.trim() || !newPostTitle.trim() || !user) return;

    const postsRef = collection(db, 'posts');
    const newPostDoc = doc(postsRef);
    const path = `posts/${newPostDoc.id}`;

    try {
      const newPostData: any = {
        id: newPostDoc.id,
        authorId: user.id,
        authorName: user.name,
        authorAvatar: user.avatar,
        title: newPostTitle,
        content: newPostContent,
        category: activeFilter === 'question' ? 'Vraag Van De Dag' : 'Algemeen',
        likes: 0,
        likedBy: [],
        comments: 0,
        timestamp: serverTimestamp(),
        pinned: false
      };

      if (attachment) {
        newPostData.attachment = attachment;
      }

      await setDoc(newPostDoc, newPostData);
      resetForm();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleLike = async (post: Post) => {
    if (!user) return;
    
    const postRef = doc(db, 'posts', post.id);
    const isLiked = post.likedBy?.includes(user.id);
    
    try {
      await updateDoc(postRef, {
        likes: isLiked ? post.likes - 1 : post.likes + 1,
        likedBy: isLiked 
          ? post.likedBy.filter(id => id !== user.id)
          : [...(post.likedBy || []), user.id]
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `posts/${post.id}`);
    }
  };

  const resetForm = () => {
    setNewPostContent('');
    setNewPostTitle('');
    setAttachment(null);
    setIsExpanded(false);
  };

  const handleMagicDraft = async () => {
    if (!newPostTitle) {
      alert("Voer eerst een titel of onderwerp in!");
      return;
    }
    setIsGenerating(true);
    const draft = await generatePostHelp(newPostTitle);
    setNewPostContent(draft);
    setIsGenerating(false);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real app, you'd upload to Firebase Storage here
      // For now, we'll use a local URL as a placeholder
      const url = URL.createObjectURL(file);
      setAttachment({ type, url });
    }
  };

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

  // Filter posts logic
  const filteredPosts = posts.filter(post => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'question') return post.category === 'Vraag Van De Dag';
      return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Community</h1>
            <p className="text-gray-500 mt-1">Verbind, bespreek en groei samen.</p>
        </div>
      </div>

      {/* Collapsible Create Post Widget */}
      {canCreatePost ? (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 transition-all duration-300">
            {!isExpanded ? (
            // Collapsed State
            <div 
                className="p-4 flex items-center space-x-4 cursor-pointer hover:bg-gray-50 rounded-2xl transition-colors"
                onClick={() => setIsExpanded(true)}
            >
                <img src={user?.avatar} alt="Me" className="w-10 h-10 rounded-full object-cover" />
                <div className="flex-1 bg-gray-100 text-gray-500 rounded-full px-5 py-2.5 text-sm">
                {activeFilter === 'question' ? 'Plaats een nieuwe Vraag van de Dag...' : 'Start een discussie...'}
                </div>
                <div className="flex space-x-2 text-gray-400">
                <ImageIcon size={20} />
                <Video size={20} />
                </div>
            </div>
            ) : (
            // Expanded State
            <div className="p-6">
                <div className="flex items-start space-x-4">
                <img src={user?.avatar} alt="Me" className="w-10 h-10 rounded-full object-cover mt-1" />
                <div className="flex-1 space-y-4">
                    <input
                        type="text"
                        placeholder={activeFilter === 'question' ? "Onderwerp van de vraag" : "Titel van je bericht"}
                        autoFocus
                        className="w-full text-lg font-bold placeholder-gray-400 border-none focus:ring-0 p-0 text-gray-900"
                        value={newPostTitle}
                        onChange={(e) => setNewPostTitle(e.target.value)}
                    />
                    <textarea
                    placeholder={activeFilter === 'question' ? "Stel je vraag aan de community..." : "Waar denk je aan?"}
                    className="w-full h-32 resize-none text-gray-600 placeholder-gray-400 border-none focus:ring-0 p-0 text-base"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    />

                    {/* Attachment Preview (Post Creation) */}
                    {attachment && (
                    <div className="relative rounded-lg overflow-hidden border border-gray-100 bg-gray-50 inline-block max-w-xs">
                        <button 
                        onClick={() => setAttachment(null)}
                        className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70 transition-colors z-10"
                        >
                        <X size={16} />
                        </button>
                        <div className="aspect-[4/5] relative">
                        {attachment.type === 'image' ? (
                            <img src={attachment.url} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <video src={attachment.url} controls className="w-full h-full object-cover" />
                        )}
                        </div>
                    </div>
                    )}
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t border-gray-50 gap-4">
                        <div className="flex items-center space-x-2">
                            {/* Hidden Inputs */}
                            <input 
                            type="file" 
                            ref={imageInputRef} 
                            accept="image/*" 
                            hidden 
                            onChange={(e) => handleFileSelect(e, 'image')} 
                            />
                            <input 
                            type="file" 
                            ref={videoInputRef} 
                            accept="video/*" 
                            hidden 
                            onChange={(e) => handleFileSelect(e, 'video')} 
                            />

                            {/* Media Buttons */}
                            <button 
                            onClick={() => imageInputRef.current?.click()}
                            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg hover:text-elenchus-green transition-colors"
                            title="Afbeelding toevoegen"
                            >
                            <ImageIcon size={20} />
                            </button>
                            <button 
                            onClick={() => videoInputRef.current?.click()}
                            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg hover:text-elenchus-green transition-colors"
                            title="Video toevoegen"
                            >
                            <Video size={20} />
                            </button>
                            <div className="h-6 w-px bg-gray-200 mx-2" />
                            <button 
                                onClick={handleMagicDraft}
                                disabled={isGenerating}
                                className="flex items-center text-sm text-purple-600 hover:bg-purple-50 px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                <Sparkles size={16} className={`mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
                                {isGenerating ? 'Aan het schrijven...' : 'AI Concept'}
                            </button>
                        </div>

                        <div className="flex items-center space-x-3 justify-end">
                            <button 
                            onClick={resetForm}
                            className="text-gray-500 hover:text-gray-700 text-sm font-medium px-3 py-2"
                            >
                            Annuleren
                            </button>
                            <Button onClick={handlePost} disabled={!newPostTitle || !newPostContent}>
                                Plaatsen
                            </Button>
                        </div>
                    </div>
                </div>
                </div>
            </div>
            )}
        </div>
      ) : (
        activeFilter === 'question' && (
            <div className="bg-gray-50 rounded-2xl p-6 border border-dashed border-gray-200 text-center text-gray-500 flex flex-col items-center">
                <Lock size={24} className="mb-2 opacity-50" />
                <p className="text-sm">Alleen beheerders kunnen een 'Vraag Van De Dag' starten.</p>
            </div>
        )
      )}

      {/* Filter Tabs */}
      <div className="flex space-x-6 border-b border-gray-200 pb-1">
        <button 
            onClick={() => setActiveFilter('all')}
            className={`font-medium pb-3 -mb-1.5 px-1 transition-colors ${
                activeFilter === 'all' 
                ? 'text-elenchus-green border-b-2 border-elenchus-green' 
                : 'text-gray-500 hover:text-gray-800'
            }`}
        >
            Alle Berichten
        </button>
        <button 
            onClick={() => setActiveFilter('question')}
            className={`font-medium pb-3 -mb-1.5 px-1 transition-colors ${
                activeFilter === 'question' 
                ? 'text-elenchus-green border-b-2 border-elenchus-green' 
                : 'text-gray-500 hover:text-gray-800'
            }`}
        >
            Vraag Van De Dag
        </button>
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-elenchus-green"></div>
          </div>
        ) : filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-2xl p-6 shadow-soft border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                    <img src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                    <h3 className="font-semibold text-gray-900 flex items-center">
                        {post.authorName}
                        {isAdmin && post.authorId === user?.id && <span className="ml-2 bg-elenchus-green/10 text-elenchus-green text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wide">Beheerder</span>}
                    </h3>
                    <div className="flex items-center text-xs text-gray-500 space-x-2">
                        <span>{formatTimestamp(post.timestamp)}</span>
                        <span>•</span>
                        <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">{post.category}</span>
                    </div>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    {post.pinned && <Pin size={16} className="text-elenchus-green fill-current" />}
                    <button className="text-gray-400 hover:text-gray-600"><MoreHorizontal size={20} /></button>
                </div>
                </div>

                <div className="mt-4">
                <h2 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h2>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                
                {/* Attachment Rendering with 4:5 Aspect Ratio */}
                {post.attachment && (
                    <div className="mt-4 rounded-xl overflow-hidden border border-gray-100 bg-black/5 max-w-md">
                    <div className="aspect-[4/5] relative w-full">
                        {post.attachment.type === 'image' ? (
                        <img 
                            src={post.attachment.url} 
                            alt="Bijlage" 
                            className="absolute inset-0 w-full h-full object-cover" 
                        />
                        ) : (
                        <video 
                            src={post.attachment.url} 
                            controls 
                            className="absolute inset-0 w-full h-full object-cover" 
                        />
                        )}
                    </div>
                    </div>
                )}
                </div>

                <div className="mt-6 flex items-center space-x-6 border-t border-gray-50 pt-4">
                <button 
                    onClick={() => handleLike(post)}
                    className={`flex items-center space-x-2 transition-colors group ${post.likedBy?.includes(user?.id || '') ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                >
                    <Heart size={20} className={post.likedBy?.includes(user?.id || '') ? 'fill-current' : 'group-hover:fill-current'} />
                    <span className="text-sm font-medium">{post.likes}</span>
                </button>
                <button 
                    onClick={() => setActivePostId(activePostId === post.id ? null : post.id)}
                    className="flex items-center space-x-2 text-gray-500 hover:text-elenchus-green transition-colors"
                >
                    <MessageSquare size={20} />
                    <span className="text-sm font-medium">{post.comments} Reacties</span>
                </button>
                </div>
                {activePostId === post.id && (
                    <PostComments postId={post.id} onClose={() => setActivePostId(null)} />
                )}
            </div>
            ))
        ) : (
            <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                <p>Geen berichten gevonden in deze categorie.</p>
            </div>
        )}
      </div>
    </div>
  );
};
