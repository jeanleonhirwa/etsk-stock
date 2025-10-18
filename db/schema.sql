-- ETSK Stock Management System
-- Database Schema
-- Version 1.0

-- Create Database
CREATE DATABASE IF NOT EXISTS `ishuri_stock` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ishuri_stock`;

-- Table: users
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('worker', 'director', 'logistician', 'admin') NOT NULL,
  `phone` VARCHAR(50) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_active` BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- Table: items
CREATE TABLE `items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sku` VARCHAR(100) UNIQUE NULL COMMENT 'Stock Keeping Unit',
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `quantity_total` INT NOT NULL DEFAULT 0,
  `quantity_available` INT NOT NULL DEFAULT 0,
  `minimum_threshold` INT DEFAULT 10,
  `category` VARCHAR(100) NULL,
  `location` VARCHAR(100) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table: requests
CREATE TABLE `requests` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `requester_id` INT NOT NULL,
  `director_id` INT NULL,
  `status` ENUM('pending', 'approved', 'declined', 'issued', 'returned', 'cancelled') NOT NULL DEFAULT 'pending',
  `request_note` TEXT NULL,
  `director_note` TEXT NULL,
  `logistician_note` TEXT NULL,
  `expected_return_date` DATE NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`requester_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`director_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Table: request_items (Junction table for M-M relationship between requests and items)
CREATE TABLE `request_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `request_id` INT NOT NULL,
  `item_id` INT NOT NULL,
  `quantity_requested` INT NOT NULL,
  `quantity_approved` INT NULL,
  `quantity_issued` INT NULL,
  `quantity_returned` INT NULL,
  `unit_note` VARCHAR(255) NULL,
  FOREIGN KEY (`request_id`) REFERENCES `requests`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`item_id`) REFERENCES `items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Table: transactions (for logging issue/return actions)
CREATE TABLE `transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `request_item_id` INT NOT NULL,
  `action` ENUM('approve', 'issue', 'return', 'decline') NOT NULL,
  `actor_id` INT NOT NULL,
  `qty` INT NOT NULL,
  `note` TEXT NULL,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`request_item_id`) REFERENCES `request_items`(`id`),
  FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`)
) ENGINE=InnoDB;

-- Table: notifications
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `body` TEXT NOT NULL,
  `read` BOOLEAN NOT NULL DEFAULT FALSE,
  `link` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Table: audit_logs
CREATE TABLE `audit_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `actor_id` INT NULL,
  `action` VARCHAR(255) NOT NULL,
  `resource_type` VARCHAR(100) NOT NULL,
  `resource_id` INT NULL,
  `old_value` JSON NULL,
  `new_value` JSON NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Indexes for performance
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_requests_requester_id ON requests(requester_id);
CREATE INDEX idx_items_name ON items(name);
CREATE INDEX idx_items_category ON items(category);

-- --- SEED DATA --- --

-- Passwords are all 'password123' hashed with bcrypt (cost factor 10)
-- You should change these in a real application.

-- User: Worker
INSERT INTO `users` (`full_name`, `email`, `password_hash`, `role`, `phone`) VALUES
('Worker One', 'worker1@etsk.ac.rw', '$2b$10$E.ExA.cZ.3c1A/2fH6aL9.b4oZ3g3Yq8Y.Kz0.d6.xW.a5.d6.xW', 'worker', '0788000001');

-- User: Director
INSERT INTO `users` (`full_name`, `email`, `password_hash`, `role`, `phone`) VALUES
('Director One', 'director1@etsk.ac.rw', '$2b$10$E.ExA.cZ.3c1A/2fH6aL9.b4oZ3g3Yq8Y.Kz0.d6.xW.a5.d6.xW', 'director', '0788000002');

-- User: Logistician
INSERT INTO `users` (`full_name`, `email`, `password_hash`, `role`, `phone`) VALUES
('Logistician One', 'logistic1@etsk.ac.rw', '$2b$10$E.ExA.cZ.3c1A/2fH6aL9.b4oZ3g3Yq8Y.Kz0.d6.xW.a5.d6.xW', 'logistician', '0788000003');

-- User: Admin
INSERT INTO `users` (`full_name`, `email`, `password_hash`, `role`, `phone`) VALUES
('Admin One', 'admin1@etsk.ac.rw', '$2b$10$E.ExA.cZ.3c1A/2fH6aL9.b4oZ3g3Yq8Y.Kz0.d6.xW.a5.d6.xW', 'admin', '0788000000');


-- Seed Items
INSERT INTO `items` (`sku`, `name`, `description`, `quantity_total`, `quantity_available`, `minimum_threshold`, `category`, `location`) VALUES
('ETSK-PEN-BL-01', 'Blue Pen', 'Standard blue ballpoint pen', 200, 200, 50, 'Stationery', 'Store A'),
('ETSK-PROJ-01', 'Projector', 'Multimedia classroom projector', 10, 10, 2, 'Electronics', 'Store B'),
('ETSK-LAP-DELL-01', 'Dell Laptop', 'Dell Latitude E5470, 16GB RAM, 256GB SSD', 25, 25, 5, 'Electronics', 'Store B'),
('ETSK-MARK-WH-01', 'Whiteboard Marker', 'Black whiteboard marker', 150, 150, 30, 'Stationery', 'Store A'),
('ETSK-GLUE-01', 'Glue Stick', 'Small glue stick for paper', 100, 100, 20, 'Crafts', 'Store A'),
('ETSK-BOOK-PHY-01', 'Physics Textbook', 'Grade 10 Physics Textbook', 300, 300, 50, 'Books', 'Library');

