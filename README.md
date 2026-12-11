# Markdown Slides

[![CI](https://github.com/Shaik-Abdullah963/stripped-ppt/actions/workflows/ci.yml/badge.svg)](https://github.com/Shaik-Abdullah963/stripped-ppt/actions/workflows/ci.yml)

A full-stack app for writing presentations in Markdown. Write on the left, see the slide on the right, and go back to
any earlier version of a slide.

![Editing a slide with live preview](docs/editor.png)

## Features

- **Markdown editor with live preview**, including tables and highlighted code
- **Version history:** every save is kept, and any version can be previewed and restored
- **Keyboard navigation** with the left and right arrow keys
- **Multiple presentations:** create, open, and delete decks and slides

![Looking through a slide's earlier versions](docs/history.png)

## Tech stack

| Part | Tools |
|---|---|
| Front end | React 19, Vite, Axios, CSS Modules, Storybook |
| Back end | Node.js, Express 5, Sequelize, SQLite |
| Tests | Jest, React Testing Library, Supertest, GitHub Actions |

## Run it

You need Node.js 22.

```bash
git clone https://github.com/Shaik-Abdullah963/stripped-ppt.git
cd stripped-ppt

# Terminal 1: API on http://localhost:3002
cd backend && npm install && npm run dev

# Terminal 2: app on http://localhost:5173
cd frontend && npm install && npm run dev
```

The database file is created the first time the API starts. To change the port or file, copy `backend/.env.example` to
`backend/.env`. If you change the port, start the front end with `VITE_API_URL=http://localhost:<port>`.

## How it works

```
React components ──► hooks (Axios) ──► Express routes ──► controllers ──► Sequelize ──► SQLite

Presentation 1 ── * Slide 1 ── * SlideVersion
```

- **Saving never overwrites.** Each save adds a `SlideVersion` with the next version number. The slide shows the newest.
- **Restoring adds a version too.** The old text is saved as the newest version, so no history is lost.
- **Deleting cascades.** Deleting a presentation removes its slides, and deleting a slide removes its versions.
- **The server is the source of truth.** After each change, the front end loads the slides again.

## API

Errors are returned as `{ "error": "message" }`, with status 400, 404, or 500.

| Method | Path | Purpose |
|---|---|---|
| `GET` `POST` | `/presentations` | List or create presentations |
| `GET` `PUT` `DELETE` | `/presentations/:id` | Read, rename, or delete one |
| `GET` `POST` | `/presentations/:presentationId/slides` | List slides with their latest version, or add one |
| `GET` `PUT` `DELETE` | `/presentations/:presentationId/slides/:id` | Read, update, or delete a slide |
| `GET` `POST` | `/slides/:slideId/versions` | List a slide's history, or save a new version |
| `GET` `PUT` `DELETE` | `/slides/:slideId/versions/:id` | Read, update, or delete a version |

## Tests

```bash
cd backend && npm test     # models, routes, and error handling, on an in-memory database
cd frontend && npm test    # components and hooks
cd frontend && npm run storybook
```

## Limitations

There are no user accounts, so anyone who can reach the API can edit every deck. It is meant to run locally.
