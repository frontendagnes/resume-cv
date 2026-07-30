// src/api/syncService.js
import api from "./api";
import { getSyncQueue, clearSyncQueue, getPendingFromDb, removeFromPendingDb } from "./db";

export const processSyncQueue = async () => {
  const queue = await getSyncQueue();
  if (!queue || queue.length === 0) return;

  console.log(
    `Wykryto sieć! Synchronizuję ${queue.length} operacji z serwerem...`,
  );

  for (const item of queue) {
    try {
      if (item.type === "POST") {
        await api.post(item.endpoint, item.payload);
      } else if (item.type === "PUT") {
        await api.put(item.endpoint, item.payload);
      } else if (item.type === "DELETE") {
        await api.delete(item.endpoint);
      }
    } catch (err) {
      console.error("Błąd synchronizacji zadania:", err);
      // Jeśli serwer odrzuci zapytanie lub znowu rozłączy sieć, przerywamy pętlę
      return;
    }
  }

  // Wyczyszczenie kolejki po wysłaniu wszystkich żądań
  await clearSyncQueue();
  console.log("Synchronizacja zakończona sukcesem!");
};

export const initSyncListener = () => {
  window.addEventListener("online", processSyncQueue);
};

/**
 * Pobiera oczekujące operacje z IndexedDB i wysyła je na serwer.
 */
export async function syncPendingRequests() {
  // 1. Pobieramy listę operacji z kolejki sync_queue w IndexedDB
  const pendingItems = await getPendingFromDb();

  // Jeśli brak operacji, natychmiast kończymy
  if (!pendingItems || pendingItems.length === 0) {
    return;
  }

  // 2. Przetwarzamy każdy zapisany obiekt z kolejki
  for (const item of pendingItems) {
    // Zakładamy, że obiekt w kolejce ma strukturę np. { id, url, method, payload, headers }
    const response = await fetch(item.url || "/api/cv/save", {
      method: item.method || "POST",
      headers: {
        "Content-Type": "application/json",
        ...item.headers,
      },
      body: JSON.stringify(item.payload || item.data || item),
    });

    if (!response.ok) {
      throw new Error(`Błąd serwera podczas synchronizacji: ${response.status}`);
    }

    // 3. Po pomyślnym wysłaniu do backendu usuwamy ten jeden element z IndexedDB
    await removeFromPendingDb(item.id);
  }
}