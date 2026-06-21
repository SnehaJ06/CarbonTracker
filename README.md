# 🌍 Carbon Footprint Mini Tracker

**See your environmental impact.** Enter your transport, electricity, and diet habits and get an estimated yearly CO₂ footprint plus tips to reduce it.

## Tech
- Frontend: HTML / CSS / vanilla JS
- Backend: Node.js + Express
- Database: **MySQL** (via `mysql2`)

## Setup in VS Code

### 1. Prerequisites
- Node.js installed
- MySQL Server installed and running

### 2. Install dependencies
Open this folder in VS Code, open a terminal, and run:
```bash
npm install
```

### 3. Configure your database
Copy `.env.example` to a new file named `.env` and fill in your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=carbon_tracker
DB_PORT=3306
PORT=4000
```

### 4. Create the database and table
```bash
npm run init-db
```
You should see: `✓ Database "carbon_tracker" and table "footprints" are ready.`

### 5. Start the app
```bash
npm start
```
Open **http://localhost:4000** in your browser.

## How it works
Every calculation is saved into the MySQL `footprints` table (transport, electricity, diet, and total). The breakdown bar shows which habit contributes most, and tailored tips appear below.
