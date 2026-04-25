const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
const PORT = 3000;

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '5525',
    database: 'library_management'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 3600000 }
}));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Authentication middleware
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
};

// ============ ROUTES ============

// ✅ FIX: Root route - redirects to login
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Login page
app.get('/login', (req, res) => {
    if (req.session.user) {
        res.redirect('/dashboard');
    } else {
        res.render('login', { error: null });
    }
});

// Login process
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    const query = 'SELECT * FROM admin WHERE username = ?';
    db.query(query, [username], async (err, results) => {
        if (err) {
            console.error(err);
            res.render('login', { error: 'Database error' });
            return;
        }
        
        if (results.length > 0) {
            const user = results[0];
            const validPassword = await bcrypt.compare(password, user.password);
            
            if (validPassword) {
                req.session.user = { id: user.id, username: user.username };
                res.redirect('/dashboard');
            } else {
                res.render('login', { error: 'Invalid username or password' });
            }
        } else {
            res.render('login', { error: 'Invalid username or password' });
        }
    });
});

// Dashboard
app.get('/dashboard', isAuthenticated, (req, res) => {
    res.render('dashboard', { user: req.session.user });
});

// View all books
app.get('/books', isAuthenticated, (req, res) => {
    const query = 'SELECT * FROM books ORDER BY book_id ASC';
    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).send('Database error');
            return;
        }
        res.render('books', { books: results, user: req.session.user });
    });
});

// Add book page
app.get('/add-book', isAuthenticated, (req, res) => {
    res.render('add-book', { user: req.session.user, error: null });
});

// Add book process
app.post('/add-book', isAuthenticated, (req, res) => {
    const { book_name, publisher_name, author, quantity } = req.body;
    
    if (!book_name || !publisher_name || !author || !quantity) {
        return res.render('add-book', { 
            user: req.session.user, 
            error: 'All fields are required' 
        });
    }
    
    const query = 'INSERT INTO books (book_name, publisher_name, author, quantity) VALUES (?, ?, ?, ?)';
    db.query(query, [book_name, publisher_name, author, quantity], (err, result) => {
        if (err) {
            console.error(err);
            return res.render('add-book', { 
                user: req.session.user, 
                error: 'Error adding book' 
            });
        }
        res.redirect('/books');
    });
});

// Edit book page
app.get('/edit-book/:id', isAuthenticated, (req, res) => {
    const bookId = req.params.id;
    const query = 'SELECT * FROM books WHERE book_id = ?';
    
    db.query(query, [bookId], (err, results) => {
        if (err || results.length === 0) {
            return res.redirect('/books');
        }
        res.render('edit-book', { book: results[0], user: req.session.user, error: null });
    });
});

// Update book process
app.post('/update-book/:id', isAuthenticated, (req, res) => {
    const bookId = req.params.id;
    const { book_name, publisher_name, author, quantity } = req.body;
    
    if (!book_name || !publisher_name || !author || !quantity) {
        const query = 'SELECT * FROM books WHERE book_id = ?';
        db.query(query, [bookId], (err, results) => {
            return res.render('edit-book', { 
                book: results[0], 
                user: req.session.user, 
                error: 'All fields are required' 
            });
        });
        return;
    }
    
    const query = 'UPDATE books SET book_name = ?, publisher_name = ?, author = ?, quantity = ? WHERE book_id = ?';
    db.query(query, [book_name, publisher_name, author, quantity, bookId], (err, result) => {
        if (err) {
            console.error(err);
            return res.redirect('/books');
        }
        res.redirect('/books');
    });
});

// Delete book
app.post('/delete-book/:id', isAuthenticated, (req, res) => {
    const bookId = req.params.id;
    const query = 'DELETE FROM books WHERE book_id = ?';
    
    db.query(query, [bookId], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'Error deleting book' });
        }
        res.json({ success: true, message: 'Book deleted successfully' });
    });
});

// Search book
app.get('/search-book', isAuthenticated, (req, res) => {
    const bookId = req.query.id;
    
    if (!bookId) {
        return res.redirect('/books');
    }
    
    const query = 'SELECT * FROM books WHERE book_id = ?';
    db.query(query, [bookId], (err, results) => {
        if (err) {
            console.error(err);
            return res.redirect('/books');
        }
        res.render('books', { books: results, user: req.session.user, searchId: bookId });
    });
});
// ============ MEMBER ROUTES ============

// View all members
app.get('/members', isAuthenticated, (req, res) => {
    const query = 'SELECT * FROM members ORDER BY member_id ASC';
    db.query(query, (err, results) => {
        if (err) throw err;
        res.render('members', { members: results, user: req.session.user });
    });
});

// Add member form
app.get('/add-member', isAuthenticated, (req, res) => {
    res.render('add-member', { user: req.session.user, error: null });
});

// Add member process
app.post('/add-member', isAuthenticated, (req, res) => {
    const { member_name, email, phone, address } = req.body;
    if (!member_name || !email) {
        return res.render('add-member', { user: req.session.user, error: 'Name and Email required' });
    }
    const query = 'INSERT INTO members (member_name, email, phone, address) VALUES (?, ?, ?, ?)';
    db.query(query, [member_name, email, phone, address], (err) => {
        if (err) return res.render('add-member', { user: req.session.user, error: 'Email already exists' });
        res.redirect('/members');
    });
});

// ============ ISSUE & RETURN ROUTES ============

// Issue book form
app.get('/issue-book', isAuthenticated, (req, res) => {
    // Get all books (that are available)
    const bookQuery = 'SELECT * FROM books WHERE quantity > 0 ORDER BY book_name';
    const memberQuery = 'SELECT * FROM members ORDER BY member_name ASC';
    
    db.query(bookQuery, (err, books) => {
        if (err) throw err;
        db.query(memberQuery, (err, members) => {
            if (err) throw err;
            res.render('issue-book', { books, members, user: req.session.user, error: null, success: null });
        });
    });
});

// Process issue book
app.post('/issue-book', isAuthenticated, (req, res) => {
    const { book_id, member_id, due_date } = req.body;
    const issue_date = new Date().toISOString().slice(0,10);
    
    // Check if book is available
    const checkBook = 'SELECT quantity FROM books WHERE book_id = ?';
    db.query(checkBook, [book_id], (err, results) => {
        if (err || results[0].quantity <= 0) {
            return res.render('issue-book', { 
                books: [], members: [], user: req.session.user, 
                error: 'Book not available', success: null 
            });
        }
        
        // Insert into issued_books
        const insertQuery = 'INSERT INTO issued_books (book_id, member_id, issue_date, due_date, status) VALUES (?, ?, ?, ?, "issued")';
        db.query(insertQuery, [book_id, member_id, issue_date, due_date], (err) => {
            if (err) throw err;
            
            // Decrease book quantity
            const updateBook = 'UPDATE books SET quantity = quantity - 1 WHERE book_id = ?';
            db.query(updateBook, [book_id], (err) => {
                if (err) throw err;
                res.redirect('/issued-books');
            });
        });
    });
});

// Return book form
app.get('/return-book', isAuthenticated, (req, res) => {
    const query = `SELECT ib.*, b.book_name, m.member_name 
                   FROM issued_books ib
                   JOIN books b ON ib.book_id = b.book_id
                   JOIN members m ON ib.member_id = m.member_id
                   WHERE ib.status = 'issued'`;
    db.query(query, (err, results) => {
        if (err) throw err;
        res.render('return-book', { issues: results, user: req.session.user, error: null });
    });
});

// Process return book
app.post('/return-book', isAuthenticated, (req, res) => {
    const { issue_id, book_id } = req.body;
    const return_date = new Date().toISOString().slice(0,10);
    
    // Update issued_books
    const updateIssue = 'UPDATE issued_books SET return_date = ?, status = "returned" WHERE issue_id = ?';
    db.query(updateIssue, [return_date, issue_id], (err) => {
        if (err) throw err;
        
        // Increase book quantity
        const updateBook = 'UPDATE books SET quantity = quantity + 1 WHERE book_id = ?';
        db.query(updateBook, [book_id], (err) => {
            if (err) throw err;
            res.redirect('/issued-books');
        });
    });
});

// View all issued books
app.get('/issued-books', isAuthenticated, (req, res) => {
    const query = `SELECT ib.*, b.book_name, m.member_name, m.email, m.phone
                   FROM issued_books ib
                   JOIN books b ON ib.book_id = b.book_id
                   JOIN members m ON ib.member_id = m.member_id
                   ORDER BY ib.status DESC, ib.due_date ASC`;
    db.query(query, (err, results) => {
        if (err) throw err;
        res.render('issued-books', { issues: results, user: req.session.user });
    });
});
// ============ EDIT & DELETE MEMBER ROUTES ============

// Edit member form - GET request
app.get('/edit-member/:id', isAuthenticated, (req, res) => {
    const memberId = req.params.id;
    const query = 'SELECT * FROM members WHERE member_id = ?';
    
    db.query(query, [memberId], (err, results) => {
        if (err || results.length === 0) {
            return res.redirect('/members');
        }
        res.render('edit-member', { member: results[0], user: req.session.user, error: null });
    });
});

// Update member process - POST request
app.post('/update-member/:id', isAuthenticated, (req, res) => {
    const memberId = req.params.id;
    const { member_name, email, phone, address } = req.body;
    
    // Validation
    if (!member_name || !email) {
        const query = 'SELECT * FROM members WHERE member_id = ?';
        db.query(query, [memberId], (err, results) => {
            return res.render('edit-member', { 
                member: results[0], 
                user: req.session.user, 
                error: 'Name and Email are required!' 
            });
        });
        return;
    }
    
    const query = 'UPDATE members SET member_name = ?, email = ?, phone = ?, address = ? WHERE member_id = ?';
    db.query(query, [member_name, email, phone, address, memberId], (err, result) => {
        if (err) {
            console.error(err);
            return res.redirect('/members');
        }
        res.redirect('/members');
    });
});

// Delete member - POST request
app.post('/delete-member/:id', isAuthenticated, (req, res) => {
    const memberId = req.params.id;
    
    // First check if member has any issued books
    const checkQuery = 'SELECT * FROM issued_books WHERE member_id = ? AND status = "issued"';
    db.query(checkQuery, [memberId], (err, results) => {
        if (err) {
            return res.json({ success: false, message: 'Database error' });
        }
        
        if (results.length > 0) {
            return res.json({ success: false, message: 'Cannot delete member with unreturned books!' });
        }
        
        // Delete member
        const deleteQuery = 'DELETE FROM members WHERE member_id = ?';
        db.query(deleteQuery, [memberId], (err, result) => {
            if (err) {
                return res.json({ success: false, message: 'Error deleting member' });
            }
            res.json({ success: true, message: 'Member deleted successfully' });
        });
    });
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err);
        }
        res.redirect('/login');
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`👉 Try: http://localhost:${PORT}/login`);
});