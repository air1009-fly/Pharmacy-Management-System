// AUTHENTICATION & ROLE MANAGEMENT

// Toggle password visibility on login page
function togglePassword() {
    var passInput = document.getElementById('password');
    var eyeIcon   = document.getElementById('eye-icon');
    if (passInput.type === 'password') {
        passInput.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        passInput.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// Login — validates against /api/login (MySQL users table)
async function login() {
    var username = document.getElementById('username').value.trim();
    var password = document.getElementById('password').value;
    var role     = document.querySelector('input[name="role"]:checked').value;

    if (!username || !password) {
        showError('Please enter both username and password');
        return;
    }

    try {
        var res  = await fetch('/api/login', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ username, password, role })
        });
        var data = await res.json();

        if (!res.ok) {
            showError(data.error || 'Invalid username or password');
            var card = document.querySelector('.login-card');
            card.classList.add('shake');
            setTimeout(function() { card.classList.remove('shake'); }, 500);
            return;
        }

        sessionStorage.setItem('pharmacyUser', JSON.stringify({
            id:        data.id,
            username:  data.username,
            role:      data.role,
            fullName:  data.fullName,
            loginTime: new Date().toISOString()
        }));
        window.location.href = 'dashboard.html';

    } catch (err) {
        showError('Cannot connect to server. Make sure the server is running.');
    }
}

// Show error message on login page
function showError(msg) {
    var errorDiv = document.querySelector('.error-msg');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-msg';
        var form = document.querySelector('.login-form');
        form.insertBefore(errorDiv, form.firstChild);
    }
    errorDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + msg;
    errorDiv.classList.add('show');
    setTimeout(function() { errorDiv.classList.remove('show'); }, 4000);
}

// Logout
function logout() {
    sessionStorage.removeItem('pharmacyUser');
    window.location.href = 'index.html';
}

// Check authentication and apply role-based access
function checkAuth() {
    var userData = JSON.parse(sessionStorage.getItem('pharmacyUser'));
    if (!userData) {
        window.location.href = 'index.html';
        return;
    }

    // Update header badge
    var userBadgeEl = document.getElementById('user-badge');
    if (userBadgeEl) {
        var icon = userData.role === 'admin' ? 'fa-user-shield' : 'fa-user-nurse';
        userBadgeEl.innerHTML =
            '<i class="fas ' + icon + '"></i> <span id="user-role">' +
            userData.role.charAt(0).toUpperCase() + userData.role.slice(1) + '</span>';
    }

    // Staff restrictions
    if (userData.role === 'staff') {
        document.querySelectorAll('.admin-only').forEach(function(el) {
            el.style.display = 'none';
        });
        document.querySelectorAll('.btn-icon.edit, .btn-icon.delete, .action-dropdown-wrap').forEach(function(el) {
            el.style.display = 'none';
        });
        document.querySelectorAll('.actions-col').forEach(function(th) {
            th.style.display = 'none';
        });
        if (window.location.pathname.includes('users.html')) {
            alert('Access Denied: Admin privileges required');
            window.location.href = 'dashboard.html';
        }
    }
}

// Run auth check on protected pages
document.addEventListener('DOMContentLoaded', function() {
    if (!window.location.pathname.includes('index.html') &&
        !window.location.pathname.endsWith('/')) {
        checkAuth();
    }
});

// Enter key on login
if (document.getElementById('password')) {
    document.getElementById('password').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') login();
    });
}
