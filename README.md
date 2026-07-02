# 🚀Resume v 1.0

* ⚛️ Wersja React: v19.1.1
* ⚡ Wersja Vite: v7.1.3
* 📝 Licencja: MIT

## 📝 Opis projektu

Aplikacje RESUME służy do tworzenie dokumenty CV na własne potrzeby, jeżeli szukasz lub chcesz zmienić pracę aplikacja pomoże w dodsotooswoaniu Twojego życiorysu.

Aplikacja została zbudowana przy użyciu najnowszego stosu technologicznego React 19 oraz Vite, co zapewnia błyskawiczne działanie środowiska deweloperskiego oraz zoptymalizowany build produkcyjny. Projekt wykorzystuje architekturę Context API do zarządzania stanem globalnym, system routingu oparty na dynamicznej konfiguracji oraz integrację z Firebase/Google OAuth.

Jest to tylko fronted aplikacji.

---

## ✨ Funkcje systemu

* 🔒 Automatyczne logowanie (Auto-Login): System sprawdza obecność tokenu JWT w localStorage przy starcie aplikacji i automatycznie autoryzuje użytkownika.
* 👤 Dynamiczny profil użytkownika: Zarządzanie stanem zalogowanego użytkownika (ID, e-mail, username, avatar).
* 🎛️ Synchronizacja preferencji: Automatyczne pobieranie spersonalizowanych ustawień użytkownika (z bazy danych przez mechanizm JOIN) natychmiast po udanym logowaniu.
* 📦 Lazy Loading & Code Splitting: Optymalizacja wydajności dzięki ładowaniu komponentów tras (routes) na żądanie przy użyciu React.Suspense.
* 🔔 System powiadomień i komunikatów: Wbudowany komponent globalnego Snackbar oraz wyskakujących okien modalnych (AlertDialogSlide) do obsługi błędów i akcji systemowych.
* 🖨️ Generowanie raportów/wydruków: Wsparcie dla drukowania i eksportu widoków dzięki integracji z react-to-print oraz pagedjs.

---

## 🛠️ Technologie

### Frontend & Core:

* React (v19.1.1) – Biblioteka UI z obsługą najnowszego standardu.
* Vite (v7.1.3) – Nowoczesny, ultraszybki bundler i środowisko uruchomieniowe.
* React Router DOM (v7.8.2) – Zaawansowane zarządzanie ścieżkami w aplikacji.

### UI & Animacje:

* Material UI (MUI v7.3.2) & Emotion – Gotowe komponenty interfejsu w Material Design.
* Styled Components (v6.1.19) – Stylowanie komponentów za pomocą CSS-in-JS.
* Framer Motion (v12.23.25) – Płynne animacje i przejścia elementów UI.
* Hamburger React (v2.5.2) – Animowana ikonka menu nawigacyjnego.

### Backend, Stan i Narzędzia:

* Firebase (v12.2.1) & Data Connect – Integracja z usługami chmurowymi oraz bazą danych.
* React-OAuth/Google – Logowanie i uwierzytelnianie za pomocą konta Google.
* JWT Decode – Dekodowanie tokenów autoryzacyjnych po stronie klienta.
* React Use – Zbiór przydatnych customowych hooków Reacta.

---

## ⚙️ Wymagania wstępne

Przed uruchomieniem projektu upewnij się, że masz zainstalowane:

* Node.js (zalecana wersja LTS kompatybilna z React 19 / Vite 7)
* Menedżer pakietów npm (dostarczany razem z Node.js)

---

## 🚀 Instalacja

1. Sklonuj repozytorium:
   git clone https://github.com/frontendagnes/resume-cv.git
   cd resume-cv

2. Zainstaluj zależności:
   npm install

3. Konfiguracja zmiennych środowiskowych:
   Stwórz plik .env w głównym katalogu projektu i uzupełnij wymagane klucze:
   VITE_FIREBASE_API_KEY=[uzupełnij tutaj]
   VITE_GOOGLE_CLIENT_ID=[uzupełnij tutaj]

---

## 💻 Użycie

* Uruchomienie projektu w trybie deweloperskim:
  npm run start
  (Aplikacja otworzy się pod adresem: http://localhost:5173)

* Budowanie wersji produkcyjnej:
  npm run build

### Dostępne skrypty npm

W projekcie dostępne są następujące skrypty zdefiniowane w package.json:

* start -> vite -> Uruchamia serwer deweloperski z funkcją Hot Module Replacement (HMR).
* build -> vite build -> Kompiluje aplikację i optymalizuje pliki do wersji produkcyjnej (folder /dist).
* lint -> eslint . -> Skanuje kod źródłowy w poszukiwaniu błędów i niezgodności z linterem.
* preview -> vite preview -> Uruchamia lokalny serwer podglądu dla zbudowanej wersji produkcyjnej.

---

## 📂 Architektura stanu i autoryzacji

Aplikacja wykorzystuje dedykowany mechanizm sprawdzania stanu sesji podczas montowania komponentu głównego App.jsx. Przebiega on następująco:

1. Start aplikacji -> Sprawdzenie tokenu w localStorage.
2. Jeśli BRAK tokenu -> Ustawienie statusu na gotowy i wyświetlenie widoku publicznego.
3. Jeśli JEST token -> Wywołanie fetchUserData(token).
4. Przy SUKCESIE fetchUserData -> Zapisanie danych użytkownika (SET_USER) -> Wywołanie fetchPreferences() -> Wywołanie fetchPersonalData() -> Koniec ładowania.
5. Przy BŁĘDZIE (401/403) -> Usunięcie uszkodzonego tokenu -> Wysłanie komunikatu ALERT_ERROR -> Przekierowanie do ekranu głównego (/).
