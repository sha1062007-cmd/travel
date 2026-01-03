-- GlobeTrotter Database Schema
-- Use these queries to initialize your MySQL database manually.

-- 1. Create User Table
CREATE TABLE IF NOT EXISTS User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Trip Table
CREATE TABLE IF NOT EXISTS Trip (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    startDate DATETIME,
    endDate DATETIME,
    coverImage VARCHAR(255),
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- 3. Create Stop Table
CREATE TABLE IF NOT EXISTS Stop (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tripId INT,
    city VARCHAR(255) NOT NULL,
    country VARCHAR(255),
    arrivalDate DATETIME,
    departureDate DATETIME,
    `order` INT,
    FOREIGN KEY (tripId) REFERENCES Trip(id) ON DELETE CASCADE
);

-- 4. Create Activity Table
CREATE TABLE IF NOT EXISTS Activity (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stopId INT,
    name VARCHAR(255) NOT NULL,
    cost DECIMAL(10,2) DEFAULT 0,
    category VARCHAR(100),
    description TEXT,
    FOREIGN KEY (stopId) REFERENCES Stop(id) ON DELETE CASCADE
);
