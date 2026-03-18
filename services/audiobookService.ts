
import { db } from '../firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { Audiobook } from '../types';

const COLLECTION_NAME = 'audiobooks';

export const audiobookService = {
  // Real-time listener for all audiobooks
  subscribeAll: (callback: (books: Audiobook[]) => void) => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('title', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const books = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Audiobook[];
      callback(books);
    });
  },

  getAll: async (): Promise<Audiobook[]> => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('title', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    })) as Audiobook[];
  },

  getById: async (id: string): Promise<Audiobook | undefined> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...docSnap.data(), id: docSnap.id } as Audiobook;
    }
    return undefined;
  },

  create: async (book: Omit<Audiobook, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), book);
    return docRef.id;
  },

  update: async (id: string, updatedBook: Partial<Audiobook>): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, updatedBook);
  },

  delete: async (id: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  }
};
