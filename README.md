# Personal To-Do App

A simple multi-user task manager. Each user signs in to their own account and can only ever see and change their own tasks.

## Key features
- Register, login and logout (JWT authentication, bcrypt-hashed passwords)
- Create, view, edit, delete tasks; mark complete / reopen
- Task fields: title, description, priority (low/medium/high), due date & time
- Overview cards: pending, completed, overdue, upcoming (click a card to filter)
- Search by text, filter by status and priority
- Profile page: update name/email and change password

## Technologies
- **Frontend:** React.js (Vite), React Router, plain CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)

## Project structure
```
backend/
  server.js            Express app + MongoDB connection
  models/              User.js, Task.js (Task has a required `user` reference)
  middleware/auth.js   Verifies JWT, sets req.userId
  routes/              auth.js, tasks.js, profile.js
frontend/src/
  App.jsx, auth.jsx, api.js
  pages/               AuthPage.jsx, Tasks.jsx, Profile.jsx
```

## Setup

Prerequisites: Node.js 18+ and a running MongoDB (local or MongoDB Atlas).

### Backend
```bash
cd backend
npm install
cp .env.example .env     # then edit values
npm start                # http://localhost:5000
```

| Variable     | Description                                    |
|--------------|------------------------------------------------|
| `PORT`       | API port (default 5000)                        |
| `MONGO_URI`  | MongoDB connection string                      |
| `JWT_SECRET` | Long random string used to sign tokens         |
| `CLIENT_URL` | Frontend origin allowed by CORS                |

### Frontend
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm run dev              # http://localhost:5173
```

## How accounts and private tasks work
- Passwords are hashed with bcrypt; login returns a JWT (valid 7 days) that the frontend sends as `Authorization: Bearer <token>`.
- The `auth` middleware verifies the token and sets `req.userId` **from the token only** – never from the request body or URL.
- Every task has a required `user` field. **Every** task query in `routes/tasks.js` (list, summary, get, update, complete/reopen, delete) includes `user: req.userId`.
- Requesting another user's task id returns `404 Task not found`, so privacy is enforced in the backend, not just hidden in the UI.
- There is no admin, task sharing or assignment.

## API summary
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create account / sign in |
| GET | `/api/tasks?status=&priority=&q=` | List own tasks (status: pending, completed, overdue, upcoming) |
| GET | `/api/tasks/summary` | Counts for overview |
| POST | `/api/tasks` | Create task |
| GET/PUT/DELETE | `/api/tasks/:id` | View / edit (incl. `completed`) / delete own task |
| GET/PUT | `/api/profile` | View / update profile |
| PUT | `/api/profile/password` | Change password |

## Screenshots
_Add screenshots of the login page, task list and profile page here (e.g. in a `screenshots/` folder)._
