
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
  onSnapshot,
  arrayUnion,
  arrayRemove,
  increment
} from 'firebase/firestore';
import { Event } from '../types';

const COLLECTION_NAME = 'events';

export const eventService = {
  subscribeAll: (callback: (events: Event[]) => void) => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('date', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const events = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Event[];
      callback(events);
    });
  },

  getAll: async (): Promise<Event[]> => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('date', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id
    })) as Event[];
  },

  getById: async (id: string): Promise<Event | undefined> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...docSnap.data(), id: docSnap.id } as Event;
    }
    return undefined;
  },

  create: async (event: Omit<Event, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...event,
      attendees: event.attendees || 0,
      attendeeIds: event.attendeeIds || []
    });
    return docRef.id;
  },

  update: async (id: string, updatedEvent: Partial<Event>): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, updatedEvent);
  },

  delete: async (id: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  },

  register: async (eventId: string, userId: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, eventId);
    await updateDoc(docRef, {
      attendeeIds: arrayUnion(userId),
      attendees: increment(1)
    });
  },

  unregister: async (eventId: string, userId: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, eventId);
    await updateDoc(docRef, {
      attendeeIds: arrayRemove(userId),
      attendees: increment(-1)
    });
  }
};
