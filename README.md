# todo-monorepo

Un mini projet **fullstack TypeScript** en monorepo avec **pnpm workspaces**.

```
todo-monorepo/
├── packages/
│   ├── shared/        # Types partagés (@todo/shared)
│   ├── api/           # Backend Express + TypeScript  (port 3001)
│   └── web/           # Frontend React + Vite         (port 5173)
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

---

## Prérequis

- [Node.js](https://nodejs.org/) ≥ 18
- [pnpm](https://pnpm.io/) ≥ 9 → `npm install -g pnpm`

---

## Installation

```bash
# À la racine du projet
pnpm install
```

pnpm résout automatiquement le workspace `@todo/shared` pour les deux autres packages.

---

## Développement

```bash
# Lancer API + Web en parallèle
pnpm dev
```

| Service  | URL                     |
|----------|-------------------------|
| Frontend | http://localhost:5173   |
| API REST | http://localhost:3001   |

> Le frontend proxie `/todos` vers l'API via Vite — pas de CORS à gérer en dev.

---

## API REST

| Méthode | Route        | Description          |
|---------|--------------|----------------------|
| GET     | /todos       | Liste toutes les tâches |
| GET     | /todos/:id   | Récupère une tâche   |
| POST    | /todos       | Crée une tâche       |
| PATCH   | /todos/:id   | Met à jour une tâche |
| DELETE  | /todos/:id   | Supprime une tâche   |

### Exemple — créer une tâche

```bash
curl -X POST http://localhost:3001/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Ma nouvelle tâche", "description": "Optionnel"}'
```

### Exemple — changer le statut

```bash
curl -X PATCH http://localhost:3001/todos/<id> \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

Statuts possibles : `pending` · `in_progress` · `done`

---

## Build production

```bash
pnpm build
```

Chaque package compile dans son propre `dist/`.

---

## Package `@todo/shared`

Les types TypeScript sont définis **une seule fois** dans `packages/shared/src/index.ts`
et consommés aussi bien par l'API que par le frontend :

```ts
import type { Todo, CreateTodoRequest, ApiResponse } from "@todo/shared";
```

C'est le principal avantage du monorepo : zéro duplication, typage bout-en-bout garanti.

---

## Fonctionnalités UI

- ➕ Créer une tâche
- 🔄 Cycler le statut en un clic (`À faire → En cours → Terminé`)
- ✏️ Renommer une tâche (double-clic sur le titre)
- 🗑️ Supprimer une tâche
- 📊 Compteurs par statut en temps réel
