# Little_Corner_Gallery

This app is destined to manage the users gallery in a easy fashion.
Users that wish to have an easier time managing their photos can use this app.

## Data model
| Field       | Type         | Notes                                |
| ----------- | ------------ | ------------------------------------ |
| title       | text         | required, max 100 chars              |
| favorite    | boolean      | toggled from the list, default false |
| private     | fixed values | public, private, shared              |
| album       | relation     | Outings, Daily, Others               |
| user        | relation     | the owner of the item (from week 11) |

Sample data used across all stages:
1. Flower_garden.png, active, public
2. New_outfit.png, done, private
3. Pretty_Sunset.png, active, shared

## How to run
Open `index.html` in a browser. No build step, no server.
## AI usage
| Tool           | Used for                                  |
| -------------- | ----------------------------------------- |
| Gemini         | function adaugaTask                       |
Details per stage: see the ai-log/ folder.

## Status
- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [x] Stage 12: Docker Compose
How to run:
- cd backend && npm install && npm run dev   # terminal 1, port 3001
- cd frontend && npm install && npm run dev  # terminal 2, port 5173