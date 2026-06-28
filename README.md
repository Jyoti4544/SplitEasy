# SplitEasy — Bill Splitter for Groups

A full-stack web application that solves the real-world problem of splitting bills among friends on trips, flatmates sharing rent, or any group expense situation.

---

## 💡 Problem It Solves

Whenever friends go on a trip, someone pays for hotel, someone pays for food, someone pays for petrol. At the end nobody knows exactly who owes whom. SplitEasy tracks all expenses and automatically calculates the minimum number of transactions needed to settle all debts.

---

## 🚀 Features

- **User Authentication** — Register and login with JWT token security
- **Create Groups** — Create groups for trips, flat expenses, office lunch etc.
- **Add Members** — Add friends as members to each group
- **Track Expenses** — Record who paid, how much, and for what
- **Auto Split** — Expenses split equally among selected members automatically
- **Smart Balances** — See each member's balance instantly
- **Settle Up** — Clear list of who pays whom and how much
- **Mark Settled** — Mark payments as done to keep everything transparent
- **Profile Management** — Update name and change password

---

## 🛠️ Tech Stack

| Layer      | Technology                |
|------------|---------------------------|
| Frontend   | HTML, CSS, Vanilla JS     |
| Backend    | Node.js, Express.js       |
| Database   | MySQL                     |
| Auth       | JWT (JSON Web Token)      |
| Password   | bcryptjs (hashing)        |

---

## 📁 Project Structure

```
bill-splitter/
│
├── frontend/
│   ├── css/
│   │     style.css
│   ├── js/
│   │     auth.js
│   │     dashboard.js
│   │     group.js
│   │     expense.js
│   │     settle.js
│   │     profile.js
│   │     utils.js
│   ├── landing.html
│   ├── login.html
│   ├── register.html
│   ├── index.html
│   ├── create-group.html
│   ├── group.html
│   ├── expense.html
│   ├── settle.html
│   └── profile.html
│
└── backend/
    ├── controllers/
    │     authController.js
    │     groupController.js
    │     expenseController.js
    │     settlementController.js
    ├── routes/
    │     auth.js
    │     groups.js
    │     expenses.js
    │     settlements.js
    ├── models/
    │     User.js
    │     Group.js
    │     Expense.js
    │     Settlement.js
    ├── middleware/
    │     auth.js
    ├── db.js
    ├── server.js
    ├── database.sql
    └── package.json
```

---

## 🗄️ Database Schema

```sql
users          → id, first_name, last_name, email, password, created_at
groups         → id, name, description, category, created_by, created_at
group_members  → id, group_id, name, user_id
expenses       → id, group_id, description, amount, paid_by, date
expense_splits → id, expense_id, member_id, amount_owed
settlements    → id, group_id, from_member, to_member, amount, settled
```

---

## ⚙️ How to Run Locally

### Prerequisites
- Node.js installed
- MySQL installed
- VS Code (recommended)

### Step 1 — Setup Database

Open MySQL Workbench and run:

```sql
CREATE DATABASE spliteasy;
USE spliteasy;
```

Then run the complete `backend/database.sql` file.

### Step 2 — Setup Backend

```bash
cd bill-splitter/backend
npm install
```

Create a `.env` file in the backend folder:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=spliteasy
JWT_SECRET=spliteasy_secret_key_2024
```

Start the server:

```bash
npm run dev
```

You should see:
```
Server running on http://localhost:5000
```

### Step 3 — Open Frontend

Open `frontend/landing.html` with **Live Server** in VS Code.

Or go to:
```
http://127.0.0.1:5500/frontend/landing.html
```

---

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register        → Register new user
POST   /api/auth/login           → Login user
PUT    /api/auth/profile         → Update profile (protected)
PUT    /api/auth/change-password → Change password (protected)
```

### Groups
```
GET    /api/groups               → Get all groups for logged in user
GET    /api/groups/:id           → Get single group with members and expenses
POST   /api/groups               → Create new group
GET    /api/groups/:id/settlements → Get settlements for a group
```

### Expenses
```
POST   /api/expenses             → Add new expense
DELETE /api/expenses/:id         → Delete expense
```

### Settlements
```
PUT    /api/settlements/:id/settle → Mark settlement as paid
```

---

## 🧠 How Settlement Calculation Works

This is the core logic of the app:

1. For each member calculate **net balance** = total paid − total owed
2. Members with **positive balance** need to receive money
3. Members with **negative balance** need to pay money
4. Match debtors with creditors until all balances reach zero
5. Result is the **minimum number of transactions** to settle all debts

Example:
```
Rahul paid ₹4000 hotel (split among 4) → balance: +₹3000
Priya paid ₹2500 dinner (split among 4) → balance: +₹1875  
Amit paid ₹2000 petrol (split among 4) → balance: +₹1500
Jyoti paid ₹0 → balance: -₹6375

Result: Jyoti pays Rahul ₹3000, Priya ₹1875, Amit ₹1500
```

---

## 👩‍💻 Author

**Jyoti Sharma**  
MCA Graduate | Full Stack Developer  
[GitHub](https://github.com/yourusername) | [LinkedIn](https://linkedin.com/in/yourusername)
```
