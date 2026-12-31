import type { SavedBoard } from "@/lib/vision-board/types";

/* Boards are kept in the visitor's own browser (IndexedDB), never uploaded.
   Cut photos are stored as images inside each board, so a board opens the
   same way next time without the original files. */

const DB_NAME = "vision-board";
const STORE = "boards";
const CURRENT_KEY = "vision-board:current";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function listBoards(): Promise<SavedBoard[]> {
  const boards = await run<SavedBoard[]>("readonly", (store) => store.getAll());
  return boards.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getBoard(id: string): Promise<SavedBoard | undefined> {
  return run<SavedBoard | undefined>("readonly", (store) => store.get(id));
}

export async function putBoard(board: SavedBoard): Promise<void> {
  await run("readwrite", (store) => store.put(board));
}

export async function deleteBoard(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
}

export function currentBoardId(): string | null {
  try {
    return localStorage.getItem(CURRENT_KEY);
  } catch {
    return null;
  }
}

export function setCurrentBoardId(id: string): void {
  try {
    localStorage.setItem(CURRENT_KEY, id);
  } catch {
    /* Private browsing can refuse storage; the board still works. */
  }
}
