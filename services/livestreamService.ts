
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot, 
  getDocs, 
  getDoc,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { LivestreamRecording, LivestreamChatMessage } from '../types';

const RECORDINGS_COLLECTION = 'recordings';
const CHAT_COLLECTION = 'livestream_chat';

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

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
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
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const livestreamService = {
  // Recordings
  subscribeRecordings: (callback: (recordings: LivestreamRecording[]) => void) => {
    const q = query(collection(db, RECORDINGS_COLLECTION), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const recordings = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as LivestreamRecording[];
      callback(recordings);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, RECORDINGS_COLLECTION);
    });
  },

  getRecordingById: async (id: string): Promise<LivestreamRecording | null> => {
    const docRef = doc(db, RECORDINGS_COLLECTION, id);
    try {
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { ...docSnap.data(), id: docSnap.id } as LivestreamRecording;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${RECORDINGS_COLLECTION}/${id}`);
      return null;
    }
  },

  createRecording: async (recording: Omit<LivestreamRecording, 'id'>) => {
    try {
      return await addDoc(collection(db, RECORDINGS_COLLECTION), recording);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, RECORDINGS_COLLECTION);
    }
  },

  updateRecording: async (id: string, recording: Partial<LivestreamRecording>) => {
    const docRef = doc(db, RECORDINGS_COLLECTION, id);
    try {
      return await updateDoc(docRef, recording);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${RECORDINGS_COLLECTION}/${id}`);
    }
  },

  deleteRecording: async (id: string) => {
    const docRef = doc(db, RECORDINGS_COLLECTION, id);
    try {
      return await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${RECORDINGS_COLLECTION}/${id}`);
    }
  },

  // Chat
  subscribeChat: (callback: (messages: LivestreamChatMessage[]) => void) => {
    const q = query(collection(db, CHAT_COLLECTION), orderBy('timestamp', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as LivestreamChatMessage[];
      callback(messages);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, CHAT_COLLECTION);
    });
  },

  sendChatMessage: async (userId: string, userName: string, text: string) => {
    try {
      return await addDoc(collection(db, CHAT_COLLECTION), {
        userId,
        userName,
        text,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, CHAT_COLLECTION);
    }
  },

  clearChat: async () => {
    try {
      const q = query(collection(db, CHAT_COLLECTION));
      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      return await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, CHAT_COLLECTION);
    }
  }
};
