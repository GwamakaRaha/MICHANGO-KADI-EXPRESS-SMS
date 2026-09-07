import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, collectionGroup, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc, setDoc } from 'firebase/firestore';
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

export function useSubcollection<T>(collectionName: string, eventId?: string | null, isSuperAdmin: boolean = false) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const { tenantId: authTenantId, user } = useAuth();

  const activeTenantId = authTenantId || (user ? `tenant-${user.uid}` : null);
  const activeEventId = eventId || null;

  useEffect(() => {
    // Only subscribe to Firestore if user is authenticated
    if (!user) {
      setData([]);
      setLoading(false);
      return;
    }

    let q;
    let collectionPath = '';

    if (activeEventId && activeEventId !== 'ALL') {
      collectionPath = `events/${activeEventId}/${collectionName}`;
      const collRef = collection(db, 'events', activeEventId, collectionName);
      q = query(collRef);
    } else if (isSuperAdmin || activeEventId === 'ALL') {
      // Super admin or ALL mode fetches subcollection documents across all events
      collectionPath = `[collectionGroup]/${collectionName}`;
      q = query(collectionGroup(db, collectionName));
    } else {
      setData([]);
      setLoading(false);
      return;
    }
    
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

        const parentEventId = docSnapshot.ref.parent.parent?.id || data.eventId || activeEventId;

        items.push({ ...data, id: docId, eventId: parentEventId } as T);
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
  }, [user, activeTenantId, activeEventId, collectionName, isSuperAdmin]);

  const add = async (item: Omit<T, 'id'> | any) => {
    const targetEventId = item?.eventId || (activeEventId && activeEventId !== 'ALL' ? activeEventId : null);
    if (!targetEventId) throw new Error("Tukio halijachaguliwa kuongeza data");
    const collectionPath = `events/${targetEventId}/${collectionName}`;
    try {
      if (item && (item as any).id) {
        const { id, ...rest } = item as any;
        await addWithId(id, rest, targetEventId);
        return id;
      }
      const collRef = collection(db, 'events', targetEventId, collectionName);
      const docData = cleanFirestoreData({
        ...item,
        tenantId: item.tenantId || activeTenantId,
        eventId: targetEventId,
        createdAt: new Date().toISOString()
      });
      const docRef = await addDoc(collRef, docData);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, collectionPath);
      throw error;
    }
  };

  const addWithId = async (id: string, item: Omit<T, 'id'> | any, eventIdOverride?: string) => {
    const existingItem = (data || []).find((d: any) => d.id === id || d._id === id) as any;
    const targetEventId = eventIdOverride || (item as any)?.eventId || existingItem?.eventId || (activeEventId && activeEventId !== 'ALL' ? activeEventId : null);
    if (!targetEventId) throw new Error("Tukio halijachaguliwa kuweka data");
    const docPath = `events/${targetEventId}/${collectionName}/${id}`;
    try {
      const docRef = doc(db, 'events', targetEventId, collectionName, id);
      const docData = cleanFirestoreData({
        ...item,
        tenantId: (item as any).tenantId || activeTenantId,
        eventId: targetEventId,
        createdAt: new Date().toISOString()
      });
      await setDoc(docRef, docData, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
      throw error;
    }
  };

  const update = async (id: string, item: Partial<T> | any, eventIdOverride?: string) => {
    const existingItem = (data || []).find((d: any) => d.id === id || d._id === id) as any;
    const targetEventId = eventIdOverride || (item as any)?.eventId || existingItem?.eventId || (activeEventId && activeEventId !== 'ALL' ? activeEventId : null);
    if (!targetEventId) throw new Error("Tukio halijachaguliwa kuweka mabadiliko");
    const docPath = `events/${targetEventId}/${collectionName}/${id}`;
    try {
      const docRef = doc(db, 'events', targetEventId, collectionName, id);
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

  const remove = async (id: string, eventIdOverride?: string) => {
    const existingItem = (data || []).find((d: any) => d.id === id || d._id === id) as any;
    const targetEventId = eventIdOverride || existingItem?.eventId || (activeEventId && activeEventId !== 'ALL' ? activeEventId : null);

    // Optimistically update local data state
    setData(prev => prev.filter((item: any) => item.id !== id && item._id !== id));

    if (!targetEventId) {
      console.warn("Target event ID missing for subcollection delete, cleaned up local item:", id);
      return;
    }
    const docPath = `events/${targetEventId}/${collectionName}/${id}`;
    try {
      const docRef = doc(db, 'events', targetEventId, collectionName, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.warn(`Firestore delete warning for ${docPath}:`, error);
    }
  };

  return { data, loading, add, addWithId, update, remove };
}

export function useEvents(isSuperAdmin: boolean = false) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { tenantId: authTenantId, user } = useAuth();

  const activeTenantId = authTenantId || (user ? `tenant-${user.uid}` : null);

  useEffect(() => {
    if (!user) {
      setData([]);
      setLoading(false);
      return;
    }

    const collectionPath = 'events';
    let q;

    if (isSuperAdmin) {
      // Super Admin bypasses tenantId filter to fetch all events
      q = query(collection(db, 'events'));
    } else if (activeTenantId) {
      q = query(collection(db, 'events'), where("tenantId", "==", activeTenantId));
    } else {
      setData([]);
      setLoading(false);
      return;
    }
    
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
  }, [user, activeTenantId, isSuperAdmin]);

  const add = async (item: any) => {
    try {
      if (item && item.id) {
        const { id, ...rest } = item;
        await addWithId(id, rest);
        return id;
      }
      const docData = cleanFirestoreData({
        ...item,
        tenantId: item.tenantId || activeTenantId,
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
        tenantId: item.tenantId || activeTenantId,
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

