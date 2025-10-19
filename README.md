# Flashcards SRS (React + PHP + Webpack + JS)

A small, deliberately tedious project designed as a personal exercise in understanding — not perfection.

This app is a **Flashcard-based spaced-repetition system** (SRS) built with:
- **React** (frontend)
- **Webpack + Babel** (bundling/transpilation)
- **Plain PHP** (backend + JSON file store)
- **No frameworks, no helpers, no database**

The goal was not to make it pretty or production-ready,
but to **experience the tedium** of wiring everything manually — routing, state management, locking, CSRF protection, and ETags — to understand what actually happens under the hood.

---

## 🚀 Features (so far)
- Create, update, delete flashcards  
- Tag and search cards  
- Spaced-repetition boxes (1–5) with next due date calculation  
- “Study” mode showing only due cards  
- JSON file storage with PHP file-locking  
- Simple CSRF protection  
- React hash router (manual)  
- Webpack bundle (with hashed filenames for caching)

---

## 🧠 Philosophy
> “If you never feel the tedium, you’ll never really learn the system.”

This project exists to practice **painful clarity**:
every request, every file write, every re-render is explicit.

---

## ⚙️ Setup

```bash
npm install
npm run dev          # build/watch frontend
php -S localhost:8000 -t public
# open http://localhost:8000/#/study

