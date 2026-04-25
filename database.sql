-- Create database
CREATE DATABASE IF NOT EXISTS library_management;
USE library_management;

-- Create admin table
CREATE TABLE IF NOT EXISTS admin (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create books table
CREATE TABLE IF NOT EXISTS books (
    book_id INT PRIMARY KEY AUTO_INCREMENT,
    book_name VARCHAR(200) NOT NULL,
    publisher_name VARCHAR(100) NOT NULL,
    author VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default admin user (password: admin123)
INSERT INTO admin (username, password) 
VALUES ('librarian', '$2b$10$YourHashedPasswordHere');

-- Note: To generate the hashed password, use Node.js bcrypt:
-- Run this in a Node console: 
-- const bcrypt = require('bcrypt');
-- bcrypt.hash('admin123', 10).then(hash => console.log(hash));

-- Insert sample books
INSERT INTO books (book_name, publisher_name, author, quantity) VALUES
('The Great Gatsby', 'Scribner', 'F. Scott Fitzgerald', 5),
('To Kill a Mockingbird', 'J.B. Lippincott & Co.', 'Harper Lee', 3),
('1984', 'Secker & Warburg', 'George Orwell', 7),
('Computer Networks', 'Pearson', 'Andrew S. Tanenbaum', '978-0132126953', 'Networking', 5, 5),
('Python Programming', 'O\'Reilly', 'Guido van Rossum', '978-0596158101', 'Programming', 8, 8),
('C Programming', 'Prentice Hall', 'Dennis Ritchie', '978-0131103627', 'Programming', 6, 6),
('C++ Programming', 'Addison-Wesley', 'Bjarne Stroustrup', '978-0321563842', 'Programming', 7, 7),
('Java Programming', 'Oracle Press', 'James Gosling', '978-0134685991', 'Programming', 8, 8),
('Database Management Systems', 'McGraw-Hill', 'Raghu Ramakrishnan', '978-0072465631', 'Database', 7, 7),
('Data Structures and Algorithms', 'MIT Press', 'Thomas H. Cormen', '978-0262033848', 'Algorithms', 6, 6),
('Operating Systems', 'Pearson', 'Abraham Silberschatz', '978-1118063330', 'OS', 6, 6)
('Pride and Prejudice', 'T. Egerton', 'Jane Austen', 4);