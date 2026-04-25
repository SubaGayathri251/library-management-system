// Delete book with confirmation
function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book? This action cannot be undone.')) {
        fetch(`/delete-book/${bookId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showMessage('Book deleted successfully!', 'success');
                setTimeout(() => {
                    location.reload();
                }, 1500);
            } else {
                showMessage('Error deleting book: ' + data.message, 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('Error deleting book', 'error');
        });
    }
}

// Show message function
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `alert alert-${type}`;
    messageDiv.textContent = message;
    
    const container = document.querySelector('.content') || document.querySelector('.dashboard-content');
    if (container) {
        container.insertBefore(messageDiv, container.firstChild);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Form validation
document.addEventListener('DOMContentLoaded', function() {
    const addBookForm = document.getElementById('addBookForm');
    const editBookForm = document.getElementById('editBookForm');
    
    if (addBookForm) {
        addBookForm.addEventListener('submit', function(e) {
            const bookName = document.getElementById('book_name').value.trim();
            const publisher = document.getElementById('publisher_name').value.trim();
            const author = document.getElementById('author').value.trim();
            const quantity = document.getElementById('quantity').value;
            
            if (!bookName || !publisher || !author || !quantity) {
                e.preventDefault();
                showMessage('All fields are required!', 'error');
            }
        });
    }
    
    if (editBookForm) {
        editBookForm.addEventListener('submit', function(e) {
            const bookName = document.getElementById('book_name').value.trim();
            const publisher = document.getElementById('publisher_name').value.trim();
            const author = document.getElementById('author').value.trim();
            const quantity = document.getElementById('quantity').value;
            
            if (!bookName || !publisher || !author || !quantity) {
                e.preventDefault();
                showMessage('All fields are required!', 'error');
            }
        });
    }
});

// Search functionality
const searchInput = document.querySelector('input[name="id"]');
if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const searchForm = this.closest('form');
            if (searchForm) {
                searchForm.submit();
            }
        }
    });
}