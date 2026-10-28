# Resume Manager

## 🎯 Cel aplikacji

Resume Manager to profesjonalne narzędzie do **tworzenia, edycji i zarządzania życiorytem (CV)** oraz **danymi osobistymi**. Aplikacja umożliwia użytkownikom:

- Tworzenie i personalizację życiorytów w wielu stylach (klasyczny, nowoczesny, minimalistyczny),
- Przechowywanie danych osobistych i CV w chmurze,
- Autoryzację przez Google oraz JWT,
- Funkcję trybu offline (PWA),
- Synchronizację danych offline ↔ online,
- Generowanie i podgląd CV w trybie WYSIWYG,
- Zarządzanie zdjęciami profilowymi i galeriami,
- Powiadomienia (alerty, snackBar'y) i globalne ładowanie danych.

Aplikacja jest dostępna jako aplikacja progresywna (PWA), co oznacza, że działa offline i może być instalowana na urządzeniach końcowych.

---

## 🧩 Stos technologiczny

| Warstwa | Technologia |
|---------|-------------|
| **Frontend** | React 19, Vite, React Router 7, Material UI 7, Emotion, Framer Motion |
| **Offline/PWA** | vite-plugin-pwa |
| **Autoryzacja** | Google OAuth, JWT |
| **Backend** | Node.js, Express 5, MySQL (mysql2) |
| **Baza danych** | MySQL |
| **Poczta** | Nodemailer + Handlebars |
| **Upload** | Multer |
| **Bezpieczeństwo** | Bcryptjs, Express Rate Limit |
| **Cloud** | Firebase / DataConnect (generowany kod) |

---

## 📁 Struktura projektu

```
DataConnect-Resume-Manager/
├── backend/                    # Backend API (Express + MySQL)
│   ├── config.json             # Konfiguracja DB i usług (NIE COMMITOWAĆ)
│   ├── server.js               # Główny plik serwera
│   ├── serverTemp.js           # Alternatywny serwer (czasowy)
│   ├── package.json
│   ├── controllers/            # Kontrolery (auth, cv, image, personal, preference)
│   ├── routes/                 # Trasy API
│   ├── repositories/           # Warstwa dostępu do danych
│   ├── services/               # Logika biznesowa (cv, email, jwt, personal, profile, user)
│   ├── middleware/             # Autoryzacja, upload, rate-limit, walidacja
│   ├── sql/                    # Skrypty tworzenia tabel
│   ├── utils/                  # Pomocnicze (auth, dbErrorParser, fileHelper)
│   ├── email_templates/        # Szablony Handlebars do maili
│   └── README.md
├── frontend/                   # Frontend (Vite + React)
│   ├── public/                 # Statyczne pliki
│   ├── src/
│   │   ├── components/         # Komponenty UI
│   │   ├── hooks/              # Custom hooks
│   │   ├── state/              # Redux/Context State
│   │   ├── api/                # Klient API
│   │   ├── routes.jsx          # Trasy React Router
│   │   ├── App.jsx             # Główny komponent aplikacji
│   │   ├── index.jsx           # Punkt wejścia
│   │   ├── dataconnect-generated/  # Auto-generowany kod DataConnect
│   │   └── utility/            # Utilities
│   ├── .env.example            # Szablon zmiennych środowiskowych
│   ├── vite.config.ts          # Konfiguracja Vite + PWA
│   ├── package.json
│   └── README.md
├── README.md                   # 📍 Ten plik
└── ...
```

---

## ⚙️ Konfiguracja i instalacja

### Wymagania wstępne

| Narzędzie | Minimalna wersja |
|----------|-----------------|
| Node.js  | ≥ 20.x          |
| npm      | ≥ 10.x          |
| MySQL    | 8.0+            |

> ⚠️ `vite.config.ts` i `package.json` wymagają Node.js ≥ 20.x dla pełnej kompatybilności z Vite 8 i React 19.

---

### Krok 1: Instalacja zależności

#### Frontend
```bash
cd frontend
npm install
```

#### Backend
```bash
cd backend
npm install
```

---

### Krok 2: Konfiguracja bazy danych (MySQL)

1.  Utwórz nową bazę danych MySQL:
    ```sql
    CREATE DATABASE resume_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    ```
2.  Zaimportuj schemat tabel (opcjonalnie – aplikacja może je tworzyć):
    ```bash
    mysql -u root -p resume_manager < backend/sql/createTables.js
    ```

---

### Krok 3: Konfiguracja zmiennych środowiskowych

#### Backend: `config.json`
Plik `backend/config.json` **nie powinien być commitowany**. Zawiera m.in.:
```json
{
  "port": 3001,
  "db": {
    "host": "localhost",
    "user": "root",
    "password": "twoje_hasło",
    "database": "resume_manager"
  },
  "jwtSecret": "twoj_tajny_klucz",
  "google": {
    "clientId": "client_id_z_google",
    "clientSecret": "client_secret_z_google"
  },
  "email": {
    "user": "adres@email.com",
    "pass": "hasło_do_maila"
  }
}
```

#### Frontend: `.env`
Utwórz plik `frontend/.env` (jeśli potrzebny) bazując na `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:3001/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

### Krok 4: Uruchomienie projektu

#### 1. Backend (Node.js / Express)
```bash
cd backend
node server.js
# lub w trybie deweloperskim:
npx nodemon server.js
```
Serwer uruchomi się domyślnie na porcie z `config.json` (najczęściej **3001**).

#### 2. Frontend (Vite + React)
W drugim terminalu:
```bash
cd frontend
npm start
```
Aplikacja będzie dostępna pod adresem 👉 http://localhost:5173

> 💡 Upewnij się, że backend jest uruchomiony przed frontendem.

---

## 🚀 Dostępne skrypty (frontend)

| Skrypt | Opis |
|--------|------|
| `npm start`   | Uruchamia serwer deweloperski Vite |
| `npm run build` | Tworzy wersję produkcyjną |
| `npm run lint`  | Uruchamia ESLint |
| `npm run preview` | Podgląd zbudowanej wersji lokalnie |

> ⚠️ Nie ma wbudowanego skryptu `test` ani `npm start` dla backendu — serwer uruchamia się ręcznie za pomocą `node server.js`.

---

## 📱 Funkcje aplikacji

- **PWA (Progressive Web App)** – aplikacja działa offline i może być zainstalowana na urządzeniach mobilnych i desktopowych.
- **Tryb ciemny / jasny** – wsparcie dla różnych motywów.
- **Responsywność** – pełna kompatybilność z urządzeniami mobilnymi.
- **Edytor CV wizualny** – interaktywny podgląd życiorytu w czasie rzeczywistym.
- **Galeria zdjęć** – przesyłanie i zarządzanie zdjęciami profilowymi.
- **Autoryzacja** – logowanie Google oraz przez token JWT.
- **Powiadomienia e-mail** – rejestracja, reset hasła (Nodemailer + Handlebars).

---

## 🛠️ Rozwój

Jeśli chcesz wspomóc rozwój projektu:

1.  Forkuj repozytorium,
2.  Utwórz nową gałąź: `git checkout -b feature/nazwa-funkcji`,
3.  Wprowadź zmiany i zacommituj: `git commit -m "Dodano: opis"`,
4.  Wyślij: `git push origin feature/nazwa-funkcji`,
5.  Otwórz Pull Request.

---

## 📄 Licencja

Projekt objęty jest licencją **ISC** (backend) i **MIT** (frontend). Szczegóły w poszczególnych plikach `package.json`.

---

> ✉️ W razie pytań — otwórz issue lub skontaktuj się z zespołem rozwojowym.