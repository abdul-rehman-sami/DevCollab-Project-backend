# DevCollab — Backend

The server and API for **DevCollab**, a simple team workspace where a team
keeps its projects, tasks and members in one place.

This folder stores the data, checks who is logged in, and answers the
[frontend](https://github.com/abdul-rehman-sami/DevCollab-Project-frontend).
It has no pages of its own.

---

## Backend overview

A REST API that replies with JSON. It looks after three things:

| Thing | Collection | What it is |
| --- | --- | --- |
| **User** | `users` | A person with an account — an **owner** or a **member**. |
| **Workspace** | `workspaces` | A project, with a list of members. |
| **Task** | `tasks` | A job inside one workspace. |

A request travels like this:

```
Request → app.js → routes/ → middleware (logged in?) → controller/ → model/ → MongoDB
Response ←──────────────────── JSON ←──────────────────────────────────────────┘
```

Each folder has one job: **routes** list the addresses, **middleware** checks
the login, **controllers** hold the logic, **models** describe the data.

There is no public sign-up — the `register` function exists but its route is
switched off. You create the first owner with a command, and that owner adds
everyone else.

---

## Technologies used

| Tool | Version | What it does |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 20+ | Runs JavaScript on the server. |
| [Express](https://expressjs.com) | 5 | Handles requests and addresses. |
| [MongoDB](https://www.mongodb.com) | — | The database. |
| [Mongoose](https://mongoosejs.com) | 9 | Talks to MongoDB and checks the data's shape. |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | 9 | Makes and reads login tokens. |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | 3 | Hashes passwords so real ones are never saved. |
| [cookie-parser](https://github.com/expressjs/cookie-parser) | 1 | Reads the login cookie. |
| [cors](https://github.com/expressjs/cors) | 2 | Lets the frontend call this API. |
| [dotenv](https://github.com/motdotla/dotenv) | 18 | Loads `.env`. |
| [nodemon](https://nodemon.io) | 3 | Restarts the server on save (development only). |

The code uses ES modules (`import`/`export`).

---

## Installation

You need [Node.js](https://nodejs.org) 20+ and MongoDB — either
[installed locally](https://www.mongodb.com/docs/manual/installation/) or a
free cloud database from [Atlas](https://www.mongodb.com/atlas).

```bash
git clone https://github.com/abdul-rehman-sami/DevCollab-Project-backend.git
cd DevCollab-Project-backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

Then fill in `.env` — see the next section.

---

## Environment variables (.env)

`.env` is in `.gitignore`, so it never leaves your computer.
`.env.example` is the shareable copy.

| Variable | Required | Example | What it is |
| --- | --- | --- | --- |
| `PORT` | No | `2002` | Port the server listens on. Defaults to `5000`. |
| `MONGO_URI` | **Yes** | `mongodb://127.0.0.1:27017` | Where MongoDB is. |
| `JWT_SECRET` | **Yes** | a long random text | Signs the login tokens. |
| `NODE_ENV` | No | `production` | Set on a live server so the cookie is HTTPS-only. |

A working local `.env`:

```env
PORT=2002
MONGO_URI=mongodb://127.0.0.1:27017
JWT_SECRET=paste-a-long-random-text-here
```

Make a good secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Keep `PORT` in step with the frontend**, whose `vite.config.js` forwards
> `/api` to `http://localhost:2002`. `.env.example` suggests `5000` — use
> either, as long as both files agree.

Never commit your real `.env`: anyone with your `JWT_SECRET` can forge a login
for any account.

---

## How to run the backend server

```bash
npm run dev
```

It connects to MongoDB first, then starts:

```
MongoDB Connected: 127.0.0.1 (database: DevCollab)
Server running on port 2002
```

Open **http://localhost:2002/** to check — you should get
`{ "success": true, "message": "DevCollab API is running" }`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts and restarts on save. Use while building. |
| `npm start` | Starts once, no auto-restart. Use on a live server. |
| `npm run create-owner` | Creates the first owner account. |

**Create the first account** (the database starts empty, so nobody can log in):

```bash
npm run create-owner -- "Your Name" you@mail.com yourpassword
```

The password needs at least 6 characters. After that, log in on the frontend
and add everyone else from the **Members** page.

---

## Backend folder structure

```
├── index.js                 Connects to MongoDB, then starts the server
├── .env / .env.example      Settings (real one never committed)
└── src/
    ├── app.js               Builds the Express app, joins the routes
    ├── config/
    │   └── database.js          Connects to the "DevCollab" database
    ├── model/               The shape of the data
    │   ├── user.js, workspace.js, task.js
    ├── routes/              Addresses → controllers
    │   ├── authenticationroutes.js   /api/auth
    │   ├── workspaceroutes.js        /api/workspaces
    │   ├── taskroutes.js             /api/tasks
    │   └── memberroutes.js           /api/members
    ├── controller/          The work behind each address
    │   ├── authenticationcontroller.js, workspacecontroller.js,
    │   │   taskcontroller.js, membercontroller.js
    ├── middleware/
    │   └── authenticationmiddleware.js   Blocks anyone not logged in
    ├── utils/
    │   ├── generatetoken.js       Makes the token and its cookie
    │   └── workspaceAccess.js     Checks a user belongs to a workspace
    └── scripts/
        └── createOwner.js         One-off: make the first owner
```

`app.js` only builds the app and `index.js` starts it, so the app can be loaded
without a server listening — handy for testing.

---

## API endpoints documentation

Base address `http://localhost:2002`. Everything is JSON. **Login?** means the
`token` cookie must be sent; "Anyone" means any logged-in user.

| Method | Address | Login? | Who? | What it does |
| --- | --- | --- | --- | --- |
| `GET` | `/` | No | — | Checks the API is running. |
| `POST` | `/api/auth/login` | No | — | Signs in, sets the cookie. |
| `POST` | `/api/auth/logout` | No | — | Signs out, deletes the cookie. |
| `GET` | `/api/auth/me` | Yes | Anyone | The logged-in user's details. |
| `GET` | `/api/workspaces` | Yes | Anyone | Your workspaces, newest first. |
| `GET` | `/api/workspaces/:id` | Yes | Anyone in it | One workspace. |
| `POST` | `/api/workspaces` | Yes | Owner | Creates a workspace. |
| `PUT` | `/api/workspaces/:id` | Yes | Owner (creator) | Edits a workspace. |
| `DELETE` | `/api/workspaces/:id` | Yes | Owner (creator) | Deletes a workspace. |
| `GET` | `/api/tasks?workspaceId=...` | Yes | Anyone in the workspace | That workspace's tasks. |
| `POST` | `/api/tasks` | Yes | Anyone in the workspace | Creates a task. |
| `PUT` | `/api/tasks/:id` | Yes | Anyone in the workspace | Edits a task — **a member can only change the status**. |
| `DELETE` | `/api/tasks/:id` | Yes | Anyone in the workspace | Deletes a task. |
| `GET` | `/api/members` | Yes | Anyone | Every account, newest first. |
| `POST` | `/api/members` | Yes | Owner | Adds an account. |
| `PUT` | `/api/members/:id` | Yes | Owner | Edits an account. |
| `DELETE` | `/api/members/:id` | Yes | Owner | Removes an account. |

`POST /api/auth/register` exists in the code but its route is commented out.
Use `npm run create-owner` or `POST /api/members` instead.

### What to send

**Login** — `{ "email": "...", "password": "..." }`. Returns the user and sets
the cookie. A missing account and a wrong password give the same message, so
nobody can work out which emails exist.

**Workspace** (`POST`/`PUT`) — only `title` is required:

| Field | Allowed values | Default |
| --- | --- | --- |
| `title` | **required** | — |
| `description` | any text | `""` |
| `assignedTo` | a name, as plain text | `""` |
| `priority` | `High`, `Medium`, `Low` | `Medium` |
| `status` | `In Progress`, `Completed` | `In Progress` |
| `dueDate` | e.g. `2027-01-31` | none |
| `members` | list of user ids | `[]` |

**Task** (`POST`/`PUT`) — `title` and `workspaceId` are required:

| Field | Allowed values | Default |
| --- | --- | --- |
| `title` | **required** | — |
| `workspaceId` | **required** (on create) | — |
| `description` | any text | `""` |
| `assignedTo` | a user id | `null` |
| `priority` | `High`, `Medium`, `Low` | `Medium` |
| `status` | `To Do`, `In Progress`, `Done` | `To Do` |
| `dueDate` | e.g. `2027-01-10` | none |

**Member** (`POST`/`PUT`) — `name` and `email` required; `password` required on
create (6+ characters) and optional on edit, where leaving it out keeps the
current one. `role` is `owner` or `member`; anything else becomes `member`.


## Authentication and authorization

Two questions, answered in two places: **authentication** (*who are you?*) in
[src/middleware/authenticationmiddleware.js](src/middleware/authenticationmiddleware.js),
and **authorization** (*are you allowed?*) inside each controller.

### How logging in works

1. You send your email and password to `POST /api/auth/login`.
2. The server compares your password with the saved bcrypt hash. The real
   password is never stored, so it can't be read back.
3. On a match it makes a **JWT** holding only your user id, signed with
   `JWT_SECRET` and valid for **7 days**.
4. That token goes into a cookie called `token`:

   | Setting | Value | Why |
   | --- | --- | --- |
   | `httpOnly` | `true` | Browser JavaScript can't read it, so a script can't steal it. |
   | `secure` | `true` when `NODE_ENV=production` | HTTPS only on a live server. |
   | `sameSite` | `strict` | Only sent from your own site — blocks CSRF. |
   | `maxAge` | 7 days | Expires with the token. |

5. The browser sends it automatically from then on; the frontend never handles
   the token itself. `POST /api/auth/logout` deletes the cookie.

### How a protected route is checked

Protected routes start with `router.use(protect)`, covering every address below
it. For each request it reads the `token` cookie, checks the signature and
expiry, looks the user up by the id inside it, and puts them on `req.user`. A
missing cookie, a fake or expired token, or a deleted account all give `401`.

### Roles

Every user is an **owner** or a **member**. New users default to `owner`, so
accounts made before roles existed keep working.

| Action | Owner | Member |
| --- | --- | --- |
| Log in, see own details | Yes | Yes |
| See workspaces they belong to | Yes | Yes |
| Create / edit / delete a workspace | Yes | No |
| See tasks, create a task | Yes | Yes |
| Change a task's status | Yes | Yes |
| Edit a task's title, assignee, priority, due date | Yes | No |
| Delete a task | Yes | Yes |
| List members | Yes | Yes |
| Add / edit / remove members | Yes | No |

A member's edit is trimmed on the server, so sending extra fields changes
nothing — they can move a task along the board but can't rename it or reassign
it.



### Known limits

Worth knowing before this is used for real:

- **CORS is open to every origin** (`app.use(cors())`). A live site should be
  limited to the frontend's address, with `credentials: true`.
- **Any logged-in user can list every account** via `GET /api/members`,
  including names, emails, roles and positions.
- **Login has no rate limit**, so passwords can be guessed by machine.
- **Deleting a workspace leaves its tasks behind** in the database.

---

## Database configuration

[src/config/database.js](src/config/database.js) connects with Mongoose at
startup. The database name, **`DevCollab`**, is set in that file, not `.env`:

```js
await mongoose.connect(process.env.MONGO_URI, { dbName: "DevCollab" });
```

So `MONGO_URI` only says *where* MongoDB is. MongoDB creates `DevCollab` itself
the first time something is saved — nothing to set up by hand. If the
connection fails the server prints the error and stops, rather than running
without a database.

| Where | `MONGO_URI` |
| --- | --- |
| Your computer | `mongodb://127.0.0.1:27017` |
| Atlas (cloud) | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net` |

On Atlas, allow your IP under **Network Access** or the connection times out.

### What each collection stores

**users** — `name` (required), `email` (required, **unique**, lower-cased),
`password` (required, bcrypt-hashed, hidden unless asked for with
`.select("+password")`), `role` (`owner`/`member`, default `owner`),
`position` (optional).

**workspaces** — `title` (required), `description`, `assignedTo` (a name as
plain text), `priority` (`High`/`Medium`/`Low`), `status`
(`In Progress`/`Completed`), `dueDate`, `members` (ids → `users`), `createdBy`
(id → `users`, required).

**tasks** — `title` (required), `description`, `assignedTo` (id → `users`, or
`null`), `priority` (`High`/`Medium`/`Low`), `status`
(`To Do`/`In Progress`/`Done`), `workspace` (id → `workspaces`, required),
`createdBy` (id → `users`, required).

All three also get `createdAt` and `updatedAt` automatically.

