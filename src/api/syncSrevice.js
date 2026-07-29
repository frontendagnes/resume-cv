// src/api/syncService.js
import api from "./api";
import { getSyncQueue, clearSyncQueue } from "./db";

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
