import type { ProjectData } from '../store/scheduleStore';

export interface ProjectRecord {
  id: string;
  name: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  data: ProjectData;
}

const DB_NAME = 'paike2-projects';
const DB_VERSION = 1;
const PROJECT_STORE = 'projects';
const META_STORE = 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

const openDb = (): Promise<IDBDatabase> => {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROJECT_STORE)) {
        db.createObjectStore(PROJECT_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
};

const requestToPromise = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export const getAllProjects = async (): Promise<ProjectRecord[]> => {
  const db = await openDb();
  const tx = db.transaction(PROJECT_STORE, 'readonly');
  const store = tx.objectStore(PROJECT_STORE);
  return requestToPromise(store.getAll() as IDBRequest<ProjectRecord[]>);
};

export const getProject = async (id: string): Promise<ProjectRecord | undefined> => {
  if (!id) return undefined;
  const db = await openDb();
  const tx = db.transaction(PROJECT_STORE, 'readonly');
  return requestToPromise(tx.objectStore(PROJECT_STORE).get(id) as IDBRequest<ProjectRecord | undefined>);
};

export const putProject = async (record: ProjectRecord): Promise<void> => {
  const db = await openDb();
  const tx = db.transaction(PROJECT_STORE, 'readwrite');
  tx.objectStore(PROJECT_STORE).put(record);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const deleteProjectRecord = async (id: string): Promise<void> => {
  const db = await openDb();
  const tx = db.transaction(PROJECT_STORE, 'readwrite');
  tx.objectStore(PROJECT_STORE).delete(id);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const getActiveId = async (): Promise<string | null> => {
  const db = await openDb();
  const tx = db.transaction(META_STORE, 'readonly');
  const value = await requestToPromise(tx.objectStore(META_STORE).get('activeId') as IDBRequest<string | undefined>);
  return value ?? null;
};

export const setActiveId = async (id: string): Promise<void> => {
  const db = await openDb();
  const tx = db.transaction(META_STORE, 'readwrite');
  tx.objectStore(META_STORE).put(id, 'activeId');
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};
