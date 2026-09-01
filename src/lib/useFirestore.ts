import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';

function cleanFirestoreData(data: any): any {
  if (data === null || data === undefined) return null;
  if (typeof data !== 'object') return data;
  if (data instanceof Date) return data.toISOString();
  if (Array.isArray(data)) {
    return data.map(item => cleanFirestoreData(item)).filter(item => item !== undefined);
  }

  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      cleaned[key] = cleanFirestoreData(value);
    }
  }
  return cleaned;
}

export function useSubcollection<T>(collectionName: string, eventId?: string | null) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const { tenantId: authTenantId, user } = useAuth();

  const activeTenantId = authTenantId || (user ? `tenant-${user.uid}` : null);
  const activeEventId = eventId || null;

  useEffect(() => {
    // Only subscribe to Firestore if user is authenticated and tenant/event IDs exist
    if (!user || !activeTenantId || !activeEventId) {
      setData([]);
      setLoading(false);
      return;
    }

    const collectionPath = `events/${activeEventId}/${collectionName}`;
    const collRef = collection(db, 'events', activeEventId, collectionName);
    const q = query(collRef);
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: T[] = [];
      const seenKeys = new Set<string>();

      for (const docSnapshot of snapshot.docs) {
        const data = docSnapshot.data() as any;
        const docId = docSnapshot.id;
        const storedId = data?.id;

        if (seenKeys.has(docId) || (storedId && seenKeys.has(storedId))) {
          continue;
        }

        seenKeys.add(docId);
        if (storedId) {
          seenKeys.add(storedId);
        }

        items.push({ ...data, id: docId } as T);
      }

      setData(items);
      setLoading(false);
    }, (error) => {
      console.warn(`Firestore snapshot warning for ${collectionPath}:`, error.message);
      setLoading(false);
      try {
        handleFirestoreError(error, OperationType.GET, collectionPath);
      } catch (e) {
        // Suppress unhandled rejection crashing the view while reporting
      }
    });

    return () => unsubscribe();
  }, [user, activeTenantId, activeEventId, collectionName]);

  const add = async (item: Omit<T, 'id'> | any) => {
    if (!activeEventId) throw new Error("Tukio halijachaguliwa");
    const collectionPath = `events/${activeEventId}/${collectionName}`;
    try {
      if (item && (item as any).id) {
        const { id, ...rest } = item as any;
        await addWithId(id, rest);
        return id;
      }
      const collRef = collection(db, 'events', activeEventId, collectionName);
      const docData = cleanFirestoreData({
        ...item,
        tenantId: activeTenantId,
        eventId: activeEventId,
        createdAt: new Date().toISOString()
      });
      const docRef = await addDoc(collRef, docData);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
      throw error;
    }
  };

  const addWithId = async (id: string, item: Omit<T, 'id'>) => {
    if (!activeEventId) throw new Error("Tukio halijachaguliwa");
    const docPath = `events/${activeEventId}/${collectionName}/${id}`;
    try {
      const docRef = doc(db, 'events', activeEventId, collectionName, id);
      const docData = cleanFirestoreData({
        ...item,
        tenantId: activeTenantId,
        eventId: activeEventId,
        createdAt: new Date().toISOString()
      });
      await setDoc(docRef, docData, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
      throw error;
    }
  };

  const update = async (id: string, item: Partial<T>) => {
    if (!activeEventId) throw new Error("Tukio halijachaguliwa");
    const docPath = `events/${activeEventId}/${collectionName}/${id}`;
    try {
      const docRef = doc(db, 'events', activeEventId, collectionName, id);
      const docData = cleanFirestoreData({
        ...item,
        updatedAt: new Date().toISOString()
      });
      await setDoc(docRef, docData, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
      throw error;
    }
  };

  const remove = async (id: string) => {
    if (!activeEventId) throw new Error("Tukio halijachaguliwa");
    const docPath = `events/${activeEventId}/${collectionName}/${id}`;
    try {
      const docRef = doc(db, 'events', activeEventId, collectionName, id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
      throw error;
    }
  };

  return { data, loading, add, addWithId, update, remove };
}

export function useEvents() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { tenantId: authTenantId, user } = useAuth();

  const activeTenantId = authTenantId || (user ? `tenant-${user.uid}` : null);

  useEffect(() => {
    // Only subscribe to Firestore if user is authenticated and tenant ID exists
    if (!user || !activeTenantId) {
      setData([]);
      setLoading(false);
      return;
    }

    const collectionPath = 'events';
    const q = query(collection(db, 'events'), where("tenantId", "==", activeTenantId));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: any[] = [];
      const seenKeys = new Set<string>();

      for (const docSnapshot of snapshot.docs) {
        const data = docSnapshot.data() as any;
        const docId = docSnapshot.id;
        const storedId = data?.id;

        if (seenKeys.has(docId) || (storedId && seenKeys.has(storedId))) {
          continue;
        }

        seenKeys.add(docId);
        if (storedId) {
          seenKeys.add(storedId);
        }

        items.push({ ...data, id: docId });
      }

      setData(items);
      setLoading(false);
    }, (error) => {
      console.warn(`Firestore snapshot warning for events:`, error.message);
      setLoading(false);
      try {
        handleFirestoreError(error, OperationType.GET, collectionPath);
      } catch (e) {
        // Suppress unhandled rejection crashing the view while reporting
      }
    });

    return () => unsubscribe();
  }, [user, activeTenantId]);

  const add = async (item: any) => {
    try {
      if (item && item.id) {
        const { id, ...rest } = item;
        await addWithId(id, rest);
        return id;
      }
      const docData = cleanFirestoreData({
        ...item,
        tenantId: activeTenantId,
        createdAt: new Date().toISOString()
      });
      const docRef = await addDoc(collection(db, 'events'), docData);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'events');
      throw error;
    }
  };
  
  const addWithId = async (id: string, item: any) => {
    try {
      const docData = cleanFirestoreData({
        ...item,
        tenantId: activeTenantId,
        createdAt: new Date().toISOString()
      });
      await setDoc(doc(db, 'events', id), docData, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events/${id}`);
      throw error;
    }
  };

  const update = async (id: string, item: any) => {
    try {
      const docData = cleanFirestoreData({
        ...item,
        updatedAt: new Date().toISOString()
      });
      await setDoc(doc(db, 'events', id), docData, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `events/${id}`);
      throw error;
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'events', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
      throw error;
    }
  };

  return { data, loading, add, addWithId, update, remove };
}

