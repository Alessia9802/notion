# Notion Clone

Un clone di Notion costruito con **Laravel 12**, **React 19 + TypeScript** (via Inertia.js), **Tailwind CSS 4** e **TipTap**.

## Funzionalità

- Pagine annidate senza limiti con albero nella sidebar
- Editor a blocchi con comando `/` (titoli, liste, checklist, citazioni, codice, divisore) e salvataggio automatico
- Icona emoji e copertina (sfumature o immagine caricata) per ogni pagina
- Ricerca rapida su titolo e contenuto (`⌘K` / `Ctrl+K`)
- Preferiti, cestino con ripristino ed eliminazione definitiva
- Login, registrazione e impostazioni profilo (starter kit Laravel)

## Requisiti

PHP 8.2+, Composer, Node 20+, SQLite (o un altro database supportato da Laravel).

## Installazione

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan storage:link
```

## Avvio in sviluppo

```bash
composer run dev
```

Apri http://localhost:8000. Il seeder crea l'utente di prova `test@example.com` con password `password`.

## Test

```bash
php artisan test
```
