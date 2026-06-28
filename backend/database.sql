-- Run this file in MySQL to create your database and tables
-- Command: mysql -u root -p < database.sql

CREATE DATABASE IF NOT EXISTS spliteasy;
USE spliteasy;

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50)  NOT NULL,
  last_name  VARCHAR(50)  NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- GROUPS TABLE
CREATE TABLE IF NOT EXISTS groups (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  category    VARCHAR(50) DEFAULT 'other',
  created_by  INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- GROUP MEMBERS TABLE
-- Each row = one member in one group
-- user_id is NULL if member is not a registered user
CREATE TABLE IF NOT EXISTS group_members (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT          NOT NULL,
  name     VARCHAR(100) NOT NULL,
  user_id  INT DEFAULT NULL,
  FOREIGN KEY (group_id) REFERENCES groups(id),
  FOREIGN KEY (user_id)  REFERENCES users(id)
);

-- EXPENSES TABLE
CREATE TABLE IF NOT EXISTS expenses (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  group_id    INT            NOT NULL,
  description VARCHAR(255)   NOT NULL,
  amount      DECIMAL(10, 2) NOT NULL,
  paid_by     INT            NOT NULL,
  date        DATE           NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (group_id) REFERENCES groups(id),
  FOREIGN KEY (paid_by)  REFERENCES group_members(id)
);

-- EXPENSE SPLITS TABLE
-- Each row = how much one member owes for one expense
CREATE TABLE IF NOT EXISTS expense_splits (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  expense_id  INT            NOT NULL,
  member_id   INT            NOT NULL,
  amount_owed DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (expense_id) REFERENCES expenses(id),
  FOREIGN KEY (member_id)  REFERENCES group_members(id)
);

-- SETTLEMENTS TABLE
-- Each row = one payment between two members
CREATE TABLE IF NOT EXISTS settlements (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  group_id    INT            NOT NULL,
  from_member INT            NOT NULL,
  to_member   INT            NOT NULL,
  amount      DECIMAL(10, 2) NOT NULL,
  settled     BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (group_id)    REFERENCES groups(id),
  FOREIGN KEY (from_member) REFERENCES group_members(id),
  FOREIGN KEY (to_member)   REFERENCES group_members(id)
);
