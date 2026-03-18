import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, Timestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { useAuth } from './FirebaseProvider';
import { Button } from './Button';

interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timestamp: any;
}

export const PostComments: React.FC<{ postId: string, onClose: () => void }> = ({ postId, onClose }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'posts', postId, 'comments'), orderBy('timestamp', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Comment)));
    });
    return () => unsubscribe();
  }, [postId]);

  const handleAddComment = async () => {
    if (!newComment.trim() || !user) return;
    
    // Add comment
    await addDoc(collection(db, 'posts', postId, 'comments'), {
      authorId: user.id,
      authorName: user.name,
      authorAvatar: user.avatar,
      text: newComment,
      timestamp: serverTimestamp()
    });
    
    // Increment comment count
    await updateDoc(doc(db, 'posts', postId), {
      comments: increment(1)
    });
    
    setNewComment('');
  };

  return (
    <div className="mt-4 border-t border-gray-100 pt-4">
      <div className="space-y-4 mb-4">
        {comments.map(comment => (
          <div key={comment.id} className="flex items-start space-x-3">
            <img src={comment.authorAvatar} alt={comment.authorName} className="w-8 h-8 rounded-full object-cover" />
            <div className="bg-gray-50 rounded-2xl px-4 py-2">
              <p className="font-semibold text-sm text-gray-900">{comment.authorName}</p>
              <p className="text-sm text-gray-600">{comment.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center space-x-2">
        <input 
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Schrijf een reactie..."
          className="flex-1 px-4 py-2 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-elenchus-green/20 focus:border-elenchus-green outline-none"
        />
        <Button onClick={handleAddComment} size="sm">Plaats</Button>
      </div>
    </div>
  );
};
