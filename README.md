# To-Do Tracker App

To-Do Tracker is a full-stack productivity application built using the MERN stack (MongoDB, Express.js, React, Node.js).

It allows users to manage daily tasks, track completion, and build consistency through a streak-based system.

---

## Features

* User authentication (Register/Login with hashed passwords)
* Create, update, delete, and complete tasks
* Date-based task organization
* Daily streak tracking system
* Calendar view for monthly task overview
* Task filtering (All / Completed / Pending)
* Export tasks as JSON

---

## Tech Stack

* Frontend: React (Vite)
* Backend: Node.js, Express.js
* Database: MongoDB (Mongoose)
* Tools: npm, REST APIs

---

## Getting Started

Follow these steps to run the project locally:

### 1. Clone the Repository

```bash
git clone https://github.com/rosa36-x/todo-react
cd todo-react
```

---

### 2. Start the Backend Server

```bash
cd server
npm install
npm start
```

---

### 3. Start the Frontend Client

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

---

### 4. Open in Browser

Copy the local development URL (usually something like `http://localhost:5173`) and open it in your browser.

---

## Project Structure

```
todo-react/
├── client/        # React frontend
├── server/        # Node.js + Express backend
└── README.md
```

---

## Notes

* Make sure both frontend and backend are running simultaneously  
* Ensure MongoDB is running locally (`mongodb://localhost:27017`)  
* Install all dependencies using `npm install`  
