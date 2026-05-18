// APPLICATION FUNCTIONS

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close modal on overlay click
document.addEventListener('click', function(e) {
    // Close modals on backdrop click
    if (e.target.classList.contains('modal') && e.target.classList.contains('active')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
        return;
    }
    // Close action menus when clicking outside
    if (!e.target.closest('.action-dropdown-wrap')) {
        document.querySelectorAll('.action-menu.open').forEach(m => m.classList.remove('open'));
    }
    // Close sale suggestions when clicking outside
    const saleSug = document.getElementById('sale-suggestions');
    if (saleSug && !e.target.closest('.sale-search-wrap')) {
        saleSug.classList.remove('open');
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// Toggle user password visibility in Users table
function toggleUserPassword(userId, actualPassword) {
    const pwdSpan = document.getElementById('pwd-' + userId);
    const eyeIcon = document.getElementById('eye-' + userId);

    if (pwdSpan.textContent === '••••••••') {
        pwdSpan.textContent = actualPassword;
        pwdSpan.style.fontFamily = 'monospace';
        pwdSpan.style.letterSpacing = '1px';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        pwdSpan.textContent = '••••••••';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// Toggle new user password in modal
function toggleNewUserPassword() {
    const input = document.getElementById('new-user-password');
    const eyeIcon = document.getElementById('new-user-eye');

    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// ── Sales: Medicine data ──────────────────────────────────────────────────────
const MEDICINES = [
    { id: null, name: 'Paracetamol',  category: 'Pain Relief',  price: 5.00,  stock: 50  },
    { id: null, name: 'Amoxicillin',  category: 'Antibiotic',   price: 15.00, stock: 8   },
    { id: null, name: 'Cough Syrup',  category: 'Cold & Flu',   price: 8.50,  stock: 32  },
    { id: null, name: 'Vitamin C',    category: 'Supplements',  price: 6.00,  stock: 100 },
    { id: null, name: 'Ibuprofen',    category: 'Pain Relief',  price: 7.00,  stock: 3   },
];

let _selectedMedicine = null;
let _currentPaymentMethod = 'cash';
let _currentDiscountType = 'none';
let _salesTotalToday = 51.50;
let _salesTodayCount = 4;

// Search medicine — show dropdown suggestions
function searchMedicine(term) {
    const box = document.getElementById('sale-suggestions');
    if (!box) return;

    term = term.trim().toLowerCase();
    if (!term) { box.classList.remove('open'); box.innerHTML = ''; return; }

    const matches = MEDICINES.filter(m => m.name.toLowerCase().includes(term));
    if (!matches.length) {
        box.innerHTML = '<div class="no-results-item"><i class="fas fa-search"></i> No medicines found</div>';
        box.classList.add('open');
        return;
    }

    box.innerHTML = matches.map(m => {
        const stockClass = m.stock === 0 ? 'sug-stock-out' : m.stock <= 5 ? 'sug-stock-low' : 'sug-stock-ok';
        const stockLabel = m.stock === 0 ? 'Out of stock' : `Stock: ${m.stock}`;
        const disabled = m.stock === 0 ? 'sug-disabled' : '';
        const click = m.stock === 0 ? '' : `onclick="selectMedicine('${m.name}')"`;
        const formIcon = { tablet: 'fa-tablet-alt', capsule: 'fa-capsules', syrup: 'fa-bottle-droplet', drops: 'fa-droplet', cream: 'fa-pump-soap' };
        const fIcon = formIcon[m.form_type] || 'fa-pills';
        const formLabel = m.form_type ? m.form_type.charAt(0).toUpperCase() + m.form_type.slice(1) : '';
        const dosageLabel = m.dosage ? m.dosage : '';
        return `
        <div class="suggestion-item ${disabled}" ${click}>
            <div>
                <div class="sug-name">${m.name} ${dosageLabel ? '<span class="sug-dosage">' + dosageLabel + '</span>' : ''}</div>
                <div class="sug-meta">
                    <span class="sug-form"><i class="fas ${fIcon}"></i> ${formLabel}</span>
                    &bull; ${m.category}
                    &bull; <span class="${stockClass}">${stockLabel}</span>
                </div>
            </div>
            <div class="sug-price">₱${m.price.toFixed(2)}</div>
        </div>`;
    }).join('');
    box.classList.add('open');
}

// Select a medicine from suggestions
function selectMedicine(name) {
    _selectedMedicine = MEDICINES.find(m => m.name === name);
    if (!_selectedMedicine) return;

    const formIcon = { tablet: 'fa-tablet-alt', capsule: 'fa-capsules', syrup: 'fa-bottle-droplet', drops: 'fa-droplet', cream: 'fa-pump-soap' };
    const fIcon    = formIcon[_selectedMedicine.form_type] || 'fa-pills';
    const formLabel = _selectedMedicine.form_type
        ? _selectedMedicine.form_type.charAt(0).toUpperCase() + _selectedMedicine.form_type.slice(1)
        : '—';

    document.getElementById('sale-search').value = _selectedMedicine.name;
    document.getElementById('selected-medicine').value = _selectedMedicine.name;
    document.getElementById('sale-unit-price').value = '₱' + _selectedMedicine.price.toFixed(2);

    // Show form type
    const formEl = document.getElementById('sale-form-type');
    if (formEl) formEl.innerHTML = '<i class="fas ' + fIcon + '"></i> ' + formLabel;

    // Show dosage
    const dosageEl = document.getElementById('sale-dosage');
    if (dosageEl) dosageEl.value = _selectedMedicine.dosage || '—';

    document.getElementById('sale-suggestions').classList.remove('open');
    document.getElementById('sale-qty').value = '';
    document.getElementById('sale-total').textContent = '0.00';
    document.getElementById('sale-qty').focus();
}

// Update total when qty changes
function updateSaleTotal() {
    if (!_selectedMedicine) return;
    const qtyInput = document.getElementById('sale-qty');
    const qty = parseInt(qtyInput.value) || 0;
    const stockWarning = document.getElementById('stock-warning');

    if (qty > _selectedMedicine.stock) {
        qtyInput.classList.add('input-error');
        if (stockWarning) {
            stockWarning.textContent = `Only ${_selectedMedicine.stock} unit(s) available in stock.`;
            stockWarning.style.display = 'block';
        }
        document.getElementById('sale-total').textContent = '0.00';
    } else {
        qtyInput.classList.remove('input-error');
        if (stockWarning) stockWarning.style.display = 'none';
        const total = qty * _selectedMedicine.price;
        document.getElementById('sale-total').textContent = total.toFixed(2);
    }
}

// Close suggestions when clicking outside — handled by unified click listener above

// Open payment modal
function openPaymentModal() {
    if (!_selectedMedicine) { alert('Please select a medicine first.'); return; }
    const qty = parseInt(document.getElementById('sale-qty').value) || 0;
    if (qty < 1) { alert('Please enter a valid quantity.'); return; }
    if (qty > _selectedMedicine.stock) {
        alert(`Not enough stock. Only ${_selectedMedicine.stock} unit(s) of ${_selectedMedicine.name} available.`);
        return;
    }

    const total     = qty * _selectedMedicine.price;
    const formLabel = _selectedMedicine.form_type
        ? _selectedMedicine.form_type.charAt(0).toUpperCase() + _selectedMedicine.form_type.slice(1)
        : '—';

    document.getElementById('txn-medicine').textContent = _selectedMedicine.name;
    document.getElementById('txn-qty').textContent      = qty;
    document.getElementById('txn-unit').textContent     = '₱' + _selectedMedicine.price.toFixed(2);
    document.getElementById('txn-subtotal').textContent = '₱' + total.toFixed(2);
    document.getElementById('txn-total').textContent    = '₱' + total.toFixed(2);
    document.getElementById('txn-form').textContent     = formLabel;
    document.getElementById('txn-dosage').textContent   = _selectedMedicine.dosage || '—';

    // Reset discount to 'none'
    _currentDiscountType = 'none';
    document.getElementById('btn-no-discount').classList.add('active');
    document.getElementById('btn-pwd').classList.remove('active');
    document.getElementById('btn-senior').classList.remove('active');
    document.getElementById('btn-pregnancy').classList.remove('active');
    document.getElementById('discount-id-field').style.display = 'none';
    document.getElementById('discount-id').value = '';
    document.getElementById('discount-summary').style.display = 'none';
    
    selectPaymentMethod('cash');
    document.getElementById('amount-given').value = '';
    document.getElementById('change-amount').textContent = '0.00';
    document.getElementById('change-display').classList.remove('insufficient');

    openModal('payment-modal');
}

// Switch payment method
function selectPaymentMethod(method) {
    _currentPaymentMethod = method;
    document.getElementById('btn-cash').classList.toggle('active', method === 'cash');
    document.getElementById('btn-cashless').classList.toggle('active', method === 'cashless');
    document.getElementById('cash-fields').style.display = method === 'cash' ? '' : 'none';
    document.getElementById('cashless-note').style.display = method === 'cashless' ? '' : 'none';
}

// Select discount type and update display
function selectDiscountType(type) {
    _currentDiscountType = type;
    
    // Update button active state
    document.getElementById('btn-no-discount').classList.toggle('active', type === 'none');
    document.getElementById('btn-pwd').classList.toggle('active', type === 'pwd');
    document.getElementById('btn-senior').classList.toggle('active', type === 'senior');
    document.getElementById('btn-pregnancy').classList.toggle('active', type === 'pregnancy');
    
    // Show/hide discount ID field
    const idField = document.getElementById('discount-id-field');
    if (type !== 'none') {
        idField.style.display = 'block';
        const labels = {
            'pwd': 'ID Number (PWD ID)',
            'senior': 'ID Number (Senior ID/Age Proof)',
            'pregnancy': 'ID Number (Maternity Card/Proof)'
        };
        document.getElementById('discount-id-label').textContent = labels[type] || 'ID Number';
    } else {
        idField.style.display = 'none';
        document.getElementById('discount-id').value = '';
    }
    
    // Calculate and update discount
    calculateDiscount();
}

// Calculate discount amount and update totals
function calculateDiscount() {
    const subtotalText = document.getElementById('txn-subtotal')?.textContent.replace('₱', '') || '0';
    const subtotal = parseFloat(subtotalText) || 0;
    
    let discountAmount = 0;
    let discountLabel = 'None';
    
    if (_currentDiscountType !== 'none') {
        discountAmount = subtotal * 0.20; // 20% discount
        
        const labels = {
            'pwd': 'PWD',
            'senior': 'Senior Citizen',
            'pregnancy': 'Pregnant'
        };
        discountLabel = labels[_currentDiscountType] || 'None';
    }
    
    // Calculate final total
    const finalTotal = Math.max(0, subtotal - discountAmount);
    
    // Update discount summary display
    const discountSummary = document.getElementById('discount-summary');
    if (_currentDiscountType === 'none') {
        discountSummary.style.display = 'none';
    } else {
        discountSummary.style.display = 'block';
        document.getElementById('discount-type-label').textContent = discountLabel;
        document.getElementById('discount-subtotal-display').textContent = '₱' + subtotal.toFixed(2);
        document.getElementById('discount-amount-display').textContent = discountAmount.toFixed(2);
    }
    
    // Update final total
    document.getElementById('txn-total').textContent = '₱' + finalTotal.toFixed(2);
    
    // Recalculate change if in cash mode
    if (_currentPaymentMethod === 'cash') {
        calculateChange();
    }
}

// Calculate change
function calculateChange() {
    const totalText = document.getElementById('txn-total').textContent.replace('₱', '');
    const total = parseFloat(totalText) || 0;
    const given = parseFloat(document.getElementById('amount-given').value) || 0;
    const change = given - total;

    const changeBox = document.getElementById('change-display');
    document.getElementById('change-amount').textContent = change >= 0 ? change.toFixed(2) : '0.00';
    changeBox.classList.toggle('insufficient', given > 0 && change < 0);
}

// Complete the sale
async function completeSale() {
    if (_currentPaymentMethod === 'cash') {
        const totalText = document.getElementById('txn-total').textContent.replace('₱', '');
        const total = parseFloat(totalText) || 0;
        const given = parseFloat(document.getElementById('amount-given').value) || 0;
        if (given < total) { alert('Amount given is less than the total. Please enter the correct amount.'); return; }
    }

    const medicine  = document.getElementById('txn-medicine').textContent;
    const qty       = document.getElementById('txn-qty').textContent;
    const unitPrice = parseFloat(document.getElementById('txn-unit').textContent.replace('₱','')) || 0;
    const total     = parseFloat(document.getElementById('txn-total').textContent.replace('₱', '')) || 0;
    const method    = _currentPaymentMethod;
    const soldQty   = parseInt(qty);
    const med       = MEDICINES.find(m => m.name === medicine);

    // ── 1. Save sale to database ──────────────────────────────────────────────
    try {
        // Calculate subtotal and discount
        const subtotal = parseFloat(document.getElementById('txn-subtotal').textContent.replace('₱', '')) || total;
        const discountAmount = _currentDiscountType !== 'none' 
            ? subtotal * 0.20
            : 0;
        const customerId = _currentDiscountType !== 'none'
            ? document.getElementById('discount-id').value || null
            : null;
        
        await fetch('/api/sales', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({
                medicine_id:    med ? med.id : 0,
                medicine_name:  medicine,
                form_type:      med ? med.form_type : null,
                dosage:         med ? med.dosage : null,
                quantity:       soldQty,
                unit_price:     unitPrice,
                subtotal:       subtotal,
                discount_type:  _currentDiscountType,
                discount_amount: discountAmount,
                total_amount:   total,
                customer_id:    customerId,
                payment_method: method,
                sold_by:        getPerformedBy()
            })
        });
    } catch(e) { /* non-fatal */ }

    // ── 2. Deduct stock in the database ───────────────────────────────────────
    if (med && med.id) {
        try {
            const res = await fetch('/api/medicines/' + med.id + '/sell', {
                method:  'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ qty: soldQty })
            });
            if (res.ok) {
                const updated = await res.json();
                med.stock     = updated.quantity;
                med.max_stock = updated.max_stock;
            }
        } catch(e) { /* non-fatal */ }
    }
    if (med) med.stock = Math.max(0, med.stock - soldQty);

    // ── 3. Add row to Today's Sales table ─────────────────────────────────────
    const now     = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const tbody   = document.getElementById('sales-history-body');
    if (tbody) {
        // Determine customer type badge
        const custTypeMap = {
            'none': { label: 'Regular', class: 'regular' },
            'pwd': { label: 'PWD (20% OFF)', class: 'pwd' },
            'senior': { label: 'Senior (20% OFF)', class: 'senior' },
            'pregnancy': { label: 'Pregnant (20% OFF)', class: 'pregnancy' }
        };
        const custType = custTypeMap[_currentDiscountType] || custTypeMap['none'];
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${timeStr}</td>
            <td>${medicine}</td>
            <td>${qty}</td>
            <td><strong>₱${total.toFixed(2)}</strong></td>
            <td><span class="cust-badge ${custType.class}">${custType.label}</span></td>
            <td><span class="pay-badge ${method}">${method === 'cash' ? 'Cash' : 'Cashless'}</span></td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);
    }

    // ── 4. Update daily totals ────────────────────────────────────────────────
    _salesTotalToday += total;
    _salesTodayCount++;
    const dailyEl = document.getElementById('daily-total');
    if (dailyEl) dailyEl.textContent = '₱' + _salesTotalToday.toFixed(2);
    const countEl = document.getElementById('sales-count-badge');
    if (countEl) countEl.textContent = _salesTodayCount + ' transaction' + (_salesTodayCount !== 1 ? 's' : '');

    closeModal('payment-modal');

    // ── 5. Reset sale form ────────────────────────────────────────────────────
    _selectedMedicine = null;
    const stockWarn = document.getElementById('stock-warning');
    if (stockWarn) stockWarn.style.display = 'none';
    document.getElementById('sale-qty').classList.remove('input-error');
    document.getElementById('sale-search').value       = '';
    document.getElementById('selected-medicine').value = '';
    document.getElementById('sale-unit-price').value   = '';
    document.getElementById('sale-qty').value          = '';
    document.getElementById('sale-total').textContent  = '0.00';
    const formEl = document.getElementById('sale-form-type');
    if (formEl) formEl.innerHTML = '—';
    const dosageEl = document.getElementById('sale-dosage');
    if (dosageEl) dosageEl.value = '';

    showToast('Sale Complete!', `${medicine} × ${qty} — ₱${total.toFixed(2)} (${method === 'cash' ? 'Cash' : 'Cashless'})${_currentDiscountType !== 'none' ? ' [20% DISCOUNT]' : ''}`, 'success');
}

// ── Sales: Load today's sales from DB ────────────────────────────────────────
async function loadTodaySales() {
    const tbody = document.getElementById('sales-history-body');
    const countEl = document.getElementById('sales-count-badge');
    const dailyEl = document.getElementById('daily-total');
    if (!tbody) return;

    try {
        const res  = await fetch('/api/sales/today');
        const data = await res.json();

        tbody.innerHTML = '';
        _salesTotalToday = 0;
        _salesTodayCount = data.length;

        if (!data.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-light);padding:20px;">No sales today yet</td></tr>';
        } else {
            data.forEach(function(s) {
                const d       = new Date(s.sold_at);
                const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                
                // Determine customer type badge
                const custTypeMap = {
                    'none': { label: 'Regular', class: 'regular' },
                    'pwd': { label: 'PWD (20% OFF)', class: 'pwd' },
                    'senior': { label: 'Senior (20% OFF)', class: 'senior' },
                    'pregnancy': { label: 'Pregnant (20% OFF)', class: 'pregnancy' }
                };
                const discountType = s.discount_type || 'none';
                const custType = custTypeMap[discountType] || custTypeMap['none'];
                
                const tr      = document.createElement('tr');
                tr.innerHTML  =
                    '<td>' + timeStr + '</td>' +
                    '<td>' + s.medicine_name + '</td>' +
                    '<td>' + s.quantity + '</td>' +
                    '<td><strong>₱' + parseFloat(s.total_amount).toFixed(2) + '</strong></td>' +
                    '<td><span class="cust-badge ' + custType.class + '">' + custType.label + '</span></td>' +
                    '<td><span class="pay-badge ' + s.payment_method + '">' + (s.payment_method === 'cash' ? 'Cash' : 'Cashless') + '</span></td>';
                tbody.appendChild(tr);
                _salesTotalToday += parseFloat(s.total_amount);
            });
        }

        if (countEl) countEl.textContent = _salesTodayCount + ' transaction' + (_salesTodayCount !== 1 ? 's' : '');
        if (dailyEl) dailyEl.textContent = '₱' + _salesTotalToday.toFixed(2);
    } catch(err) {
        console.error('Failed to load today sales:', err);
    }
}

// ── Helper: format expiration date safely (strips time/timezone) ──────────────
function formatExpiry(val) {
    if (!val) return '—';
    if (typeof val === 'string' && val.includes('T')) return val.substring(0, 10);
    return String(val).substring(0, 10);
}

// ── Dashboard: Load notifications from DB ────────────────────────────────────
async function loadNotifications() {
    var body = document.getElementById('notifications-body');
    if (!body) return;

    try {
        var res     = await fetch('/api/medicines');
        var medData = await res.json();

        var outOfStock  = medData.filter(function(m){ return m.quantity === 0 && m.status !== 'inactive'; });
        var critical    = medData.filter(function(m){ return m.quantity > 0 && m.quantity <= 5; });
        var lowStock    = medData.filter(function(m){ return m.quantity > 5 && m.quantity <= 20; });
        var expired     = medData.filter(function(m){ return m.status === 'expired'; });
        var nearExpiry  = medData.filter(function(m){ return m.status === 'near-expiry'; });
        var unavailable = medData.filter(function(m){ return m.status === 'inactive'; });

        var html = '';

        // Out of stock
        outOfStock.forEach(function(m) {
            html += notifItem('danger', 'fa-ban',
                'Out of Stock',
                m.name + ' has no remaining units',
                'inventory.html?filter=active');
        });

        // Critical stock (≤5)
        critical.forEach(function(m) {
            html += notifItem('danger', 'fa-circle-exclamation',
                'Critical Stock',
                m.name + ' — only ' + m.quantity + ' unit' + (m.quantity !== 1 ? 's' : '') + ' left',
                'inventory.html?filter=active');
        });

        // Low stock (6–20)
        lowStock.forEach(function(m) {
            html += notifItem('warning', 'fa-exclamation-circle',
                'Low Stock Alert',
                m.name + ' — only ' + m.quantity + ' units left',
                'inventory.html?filter=active');
        });

        // Expired
        expired.forEach(function(m) {
            html += notifItem('danger', 'fa-skull-crossbones',
                'Expired Medicine',
                m.name + ' expired on ' + formatExpiry(m.expiration),
                'inventory.html?filter=expired');
        });

        // Near expiry
        nearExpiry.forEach(function(m) {
            html += notifItem('warning', 'fa-clock',
                'Near Expiry',
                m.name + ' expires on ' + formatExpiry(m.expiration),
                'inventory.html?filter=near-expiry');
        });

        // Unavailable
        unavailable.forEach(function(m) {
            html += notifItem('info', 'fa-ban',
                'Unavailable',
                m.name + ' is currently set to unavailable',
                'inventory.html');
        });

        if (!html) {
            html = '<div class="activity-empty">' +
                '<i class="fas fa-check-circle" style="color:var(--success)"></i>' +
                '<span>No alerts — all medicines are in good standing</span>' +
                '</div>';
        }

        body.innerHTML = html;

        // Update notification badge count on the panel header
        var total = outOfStock.length + critical.length + lowStock.length + expired.length + nearExpiry.length + unavailable.length;
        var badge = document.getElementById('notif-count-badge');
        if (badge) {
            badge.textContent = total;
            badge.style.display = total > 0 ? '' : 'none';
        }

    } catch(e) {
        console.error('loadNotifications error:', e);
        body.innerHTML = '<div class="activity-empty"><i class="fas fa-plug-circle-xmark"></i><span>Could not load notifications: ' + e.message + '</span></div>';
    }
}

function notifItem(type, icon, title, desc, link) {
    return '<a href="' + link + '" class="notification-link">' +
        '<div class="notification-item ' + type + '">' +
        '<i class="fas ' + icon + '"></i>' +
        '<div><strong>' + title + '</strong><p>' + desc + '</p></div>' +
        '<i class="fas fa-chevron-right notif-arrow"></i>' +
        '</div></a>';
}
async function loadDashboardSummary() {
    try {
        const res  = await fetch('/api/sales/today/summary');
        const data = await res.json();
        const el   = document.getElementById('dashboard-sales-today');
        if (el) el.textContent = '₱' + parseFloat(data.total).toFixed(2);

        const medRes  = await fetch('/api/medicines');
        const medData = await medRes.json();
        const totalEl = document.getElementById('dashboard-total-medicines');
        if (totalEl) totalEl.textContent = medData.length;

        const lowEl = document.getElementById('dashboard-low-stock');
        if (lowEl) lowEl.textContent = medData.filter(function(m){ return m.quantity <= 20 && m.quantity > 0; }).length;

        const expEl = document.getElementById('dashboard-expiring-soon');
        if (expEl) expEl.textContent = medData.filter(function(m){ return m.status === 'near-expiry'; }).length;
    } catch(e) { /* non-fatal */ }
}

// Legacy processSale kept for safety (no longer called)
function processSale() { openPaymentModal(); }
function getPerformedBy() {
    try {
        var u = JSON.parse(sessionStorage.getItem('pharmacyUser'));
        return u ? u.username : 'system';
    } catch(e) { return 'system'; }
}

async function logActivity(type, title, description) {
    try {
        await fetch('/api/activity', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ type: type, title: title, description: description, performed_by: getPerformedBy() })
        });
    } catch(e) { /* non-fatal */ }
}

// ── Dashboard: Load real activities ──────────────────────────────────────────
async function loadActivities() {
    var list = document.getElementById('activity-list');
    if (!list) return;

    var iconMap = {
        'sale':            ['sale',    'fa-cash-register'],
        'login':           ['login',   'fa-right-to-bracket'],
        'medicine-add':    ['stock',   'fa-pills'],
        'medicine-update': ['stock',   'fa-pen-to-square'],
        'medicine-delete': ['danger',  'fa-trash'],
        'stock-add':       ['stock',   'fa-boxes-stacking'],
        'user-add':        ['user',    'fa-user-plus'],
        'user-update':     ['user',    'fa-user-pen'],
        'user-delete':     ['danger',  'fa-user-minus']
    };

    try {
        var res  = await fetch('/api/activity?limit=30');
        var data = await res.json();

        if (!data.length) {
            list.innerHTML = '<div class="activity-empty"><i class="fas fa-inbox"></i><span>No activities yet</span></div>';
            return;
        }

        list.innerHTML = data.map(function(a) {
            var info   = iconMap[a.type] || ['info', 'fa-circle-info'];
            var cls    = info[0];
            var icon   = info[1];
            var time   = formatActivityTime(a.created_at);
            var byText = a.performed_by && a.performed_by !== 'system' ? ' &bull; @' + a.performed_by : '';
            return '<div class="activity-item">' +
                '<div class="activity-icon ' + cls + '"><i class="fas ' + icon + '"></i></div>' +
                '<div class="activity-info">' +
                '<strong>' + a.title + '</strong>' +
                '<span>' + a.description + byText + '</span>' +
                '</div>' +
                '<div class="activity-time">' + time + '</div>' +
                '</div>';
        }).join('');
    } catch(err) {
        list.innerHTML = '<div class="activity-empty"><i class="fas fa-plug-circle-xmark"></i><span>Could not load activities</span></div>';
    }
}

function formatActivityTime(ts) {
    var d    = new Date(ts);
    var now  = new Date();
    var diff = Math.floor((now - d) / 1000);
    if (diff < 60)   return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
const API = '/api/medicines';

function statusBadgeHTML(status) {
    const map = {
        'active':      ['active',   'Active'],
        'expired':     ['expired',  'Expired'],
        'near-expiry': ['warning',  'Near Expiry'],
        'inactive':    ['inactive', 'Unavailable']
    };
    const [cls, label] = map[status] || ['inactive', status];
    return `<span class="status-badge ${cls}"><i class="fas fa-circle"></i> ${label}</span>`;
}

function qtyBadgeHTML(qty, maxStock) {
    const max = (maxStock > 0 ? parseInt(maxStock) : qty) || qty;
    const pct = max > 0 ? Math.min(100, Math.round((qty / max) * 100)) : 0;

    let label, barColor, labelColor, stockStatus;
    if (qty === 0)      { label = 'OUT';    barColor = '#c0392b'; labelColor = '#c0392b'; stockStatus = 'out'; }
    else if (qty <= 20) { label = 'LOW';    barColor = '#e67e22'; labelColor = '#e67e22'; stockStatus = 'low'; }
    else                { label = 'NORMAL'; barColor = '#27ae60'; labelColor = '#27ae60'; stockStatus = 'normal'; }

    return `<div class="qty-cell" data-stock-status="${stockStatus}">
        <div class="qty-top">
            <span class="qty-current">${qty}</span>
            <span class="qty-sep"> / </span>
            <span class="qty-max">${max}</span>
            <span class="qty-status-label" style="color:${labelColor}">${label}</span>
        </div>
        <div class="qty-bar-track">
            <div class="qty-bar-fill" style="width:${pct}%;background:${barColor};"></div>
        </div>
    </div>`;
}

function actionCellHTML(id) {
    return `
        <div class="action-buttons-vertical">
            <div class="action-dropdown-wrap">
                <button class="btn-icon edit" title="Edit" onclick="toggleActionMenu(this)"><i class="fas fa-edit"></i></button>
                <div class="action-menu">
                    <div class="action-menu-section">
                        <p class="action-menu-label">Availability</p>
                        <button onclick="apiSetAvailability(${id}, 'available', this)"><i class="fas fa-check-circle"></i> Set Available</button>
                        <button onclick="apiSetAvailability(${id}, 'unavailable', this)"><i class="fas fa-ban"></i> Set Unavailable</button>
                    </div>
                    <div class="action-menu-divider"></div>
                    <div class="action-menu-section">
                        <p class="action-menu-label">Stock</p>
                        <button onclick="openAddStockById(${id}, this)"><i class="fas fa-plus-circle"></i> Add New Stock</button>
                    </div>
                </div>
            </div>
            <button class="btn-icon delete" title="Delete" onclick="apiDeleteMedicine(${id}, this)"><i class="fas fa-trash"></i></button>
        </div>`;
}

function renderInventoryRow(med) {
    const tr = document.createElement('tr');
    tr.setAttribute('data-status', med.status);
    tr.setAttribute('data-id', med.id);
    const formIcon = { tablet: 'fa-tablet-alt', capsule: 'fa-capsules', syrup: 'fa-bottle-droplet', drops: 'fa-droplet', cream: 'fa-pump-soap', other: 'fa-pills' };
    const icon = formIcon[med.form_type] || 'fa-pills';
    const formLabel = med.form_type ? med.form_type.charAt(0).toUpperCase() + med.form_type.slice(1) : '—';
    const dosageLabel = med.dosage || '—';
    tr.innerHTML = `
        <td><strong>${med.name}</strong></td>
        <td>${med.category}</td>
        <td><span class="form-badge"><i class="fas ${icon}"></i> ${formLabel}</span></td>
        <td>${dosageLabel}</td>
        <td>${qtyBadgeHTML(med.quantity, med.max_stock)}</td>
        <td>₱${parseFloat(med.price).toFixed(2)}</td>
        <td>${formatExpiry(med.manufactured)}</td>
        <td>${formatExpiry(med.expiration)}</td>
        <td>${statusBadgeHTML(med.status)}</td>
        <td>${actionCellHTML(med.id)}</td>`;
    return tr;
}

async function loadInventory() {
    const tbody = document.querySelector('#inventory-table tbody');
    if (!tbody) return;
    try {
        const res  = await fetch(API);
        const data = await res.json();
        tbody.innerHTML = '';
        data.forEach(med => tbody.appendChild(renderInventoryRow(med)));
        // Re-apply current filter
        const activeBtn = document.querySelector('.filter-btn.active-filter');
        if (activeBtn) filterByStatus(activeBtn.dataset.filter, activeBtn);
        // Re-apply auth restrictions after re-render
        if (typeof checkAuth === 'function') checkAuth();
    } catch (err) {
        console.error('Failed to load inventory:', err);
    }
}

// Add medicine via API
function selectFormType(value, btn) {
    document.querySelectorAll('.form-type-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    document.getElementById('med-form-type').value = value;
    // Adjust default dosage unit based on form type
    var unitSelect = document.getElementById('med-dosage-unit');
    if (!unitSelect) return;
    if (value === 'syrup' || value === 'drops') {
        unitSelect.value = 'ml';
    } else if (value === 'cream') {
        unitSelect.value = 'g';
    } else {
        unitSelect.value = 'mg';
    }
}

async function saveNewMedicine() {
    const name       = document.getElementById('med-name').value.trim();
    const category   = document.getElementById('med-category').value;
    const form_type  = document.getElementById('med-form-type').value;
    const dosageVal  = document.getElementById('med-dosage-value').value.trim();
    const dosageUnit = document.getElementById('med-dosage-unit').value;
    const dosage     = dosageVal ? dosageVal + dosageUnit : null;
    const quantity   = parseInt(document.getElementById('med-quantity').value);
    const price      = parseFloat(document.getElementById('med-price').value);
    const manufactured = document.getElementById('med-manufactured').value;
    const expiration = document.getElementById('med-expiration').value;

    if (!name || !category || !form_type || isNaN(quantity) || isNaN(price) || !manufactured || !expiration) {
        showToast('Missing Fields', 'Please fill in all required fields.', 'warning');
        return;
    }
    
    // Validate that expiration is after manufactured date
    const mfgDate = new Date(manufactured);
    const expDate = new Date(expiration);
    if (expDate <= mfgDate) {
        showToast('Invalid Dates', 'Expiration date must be after manufactured date.', 'warning');
        return;
    }

    try {
        const res = await fetch(API, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ name, category, form_type, dosage, quantity, price, manufactured, expiration })
        });
        if (!res.ok) throw new Error((await res.json()).error);
        closeModal('add-medicine-modal');
        // Reset form
        document.getElementById('med-name').value        = '';
        document.getElementById('med-dosage-value').value = '';
        document.getElementById('med-quantity').value    = '';
        document.getElementById('med-price').value       = '';
        document.getElementById('med-manufactured').value = '';
        document.getElementById('add-shelf-life-info').textContent = '';
        document.getElementById('med-expiration').value  = '';
        document.getElementById('add-days-remaining-info').textContent = '';
        document.getElementById('med-form-type').value   = 'tablet';
        document.querySelectorAll('.form-type-btn').forEach(function(b) { b.classList.remove('active'); });
        var firstBtn = document.querySelector('.form-type-btn[data-value="tablet"]');
        if (firstBtn) firstBtn.classList.add('active');
        await loadInventory();
        showToast('Medicine Added', name + ' has been added to inventory.', 'success');
        logActivity('medicine-add', 'Medicine Added', name + ' (' + form_type + (dosage ? ' ' + dosage : '') + ') added — ' + quantity + ' units');
    } catch (err) {
        showToast('Error', err.message, 'danger');
    }
}

// Set availability via API
async function apiSetAvailability(id, availability, btn) {
    btn.closest('.action-menu').classList.remove('open');
    try {
        const res = await fetch(API + '/' + id + '/availability', {
            method:  'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ availability })
        });
        if (!res.ok) throw new Error((await res.json()).error);
        const med = await res.json();
        const row = document.querySelector('#inventory-table tr[data-id="' + id + '"]');
        if (row) {
            row.setAttribute('data-status', med.status);
            row.querySelector('.status-badge').outerHTML; // replaced below
            row.querySelector('td:nth-child(6)').innerHTML = statusBadgeHTML(med.status);
        }
        showToast('Updated', 'Availability set to ' + (availability === 'available' ? 'Active' : 'Unavailable') + '.', 'success');
        logActivity('medicine-update', 'Availability Changed', med.name + ' set to ' + (availability === 'available' ? 'Available' : 'Unavailable'));
    } catch (err) {
        showToast('Error', err.message, 'danger');
    }
}

// Add stock via API
let _stockTargetId = null;

function openAddStockById(id, btn) {
    _stockTargetId = id;
    const row = document.querySelector('#inventory-table tr[data-id="' + id + '"]');
    const medicineName = row ? row.querySelector('td strong').textContent : 'Medicine';
    document.getElementById('stock-medicine-name').textContent = 'Medicine: ' + medicineName;
    document.getElementById('stock-qty').value          = '';
    document.getElementById('stock-expiry').value       = '';
    document.getElementById('stock-availability').value = 'available';
    btn.closest('.action-menu').classList.remove('open');
    openModal('add-stock-modal');
}

async function saveNewStock() {
    const qty          = parseInt(document.getElementById('stock-qty').value);
    const expiry       = document.getElementById('stock-expiry').value;
    const availability = document.getElementById('stock-availability').value;

    if (!qty || qty < 1) { showToast('Invalid', 'Please enter a valid quantity.', 'warning'); return; }

    if (_stockTargetId) {
        try {
            const res = await fetch(API + '/' + _stockTargetId + '/stock', {
                method:  'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ addQty: qty, expiration: expiry || undefined, availability })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            const med = await res.json();

            // Update the row in the table
            const row = document.querySelector('#inventory-table tr[data-id="' + _stockTargetId + '"]');
            if (row) {
                row.querySelector('td:nth-child(5)').innerHTML  = qtyBadgeHTML(med.quantity, med.max_stock);
                row.querySelector('td:nth-child(7)').textContent = formatExpiry(med.expiration);
                row.querySelector('td:nth-child(8)').innerHTML  = statusBadgeHTML(med.status);
                row.setAttribute('data-status', med.status);
            }

            closeModal('add-stock-modal');
            _stockTargetId = null;
            showToast('Stock Updated', med.name + ' restocked — now ' + med.quantity + ' units.', 'success');
            logActivity('stock-add', 'Stock Added', med.name + ' restocked +' + qty + ' units (total: ' + med.quantity + ')');
        } catch (err) {
            showToast('Error', err.message, 'danger');
        }
    }
}

// Delete medicine via API
async function apiDeleteMedicine(id, btn) {
    const row  = btn.closest('tr');
    const name = row.querySelector('td strong').textContent;

    // Inline confirm using the existing delete-confirm-modal pattern
    document.getElementById('delete-user-name') && (document.getElementById('delete-user-name').textContent = name);

    if (!confirm('Remove "' + name + '" from inventory? This cannot be undone.')) return;

    try {
        const res = await fetch(API + '/' + id, { method: 'DELETE' });
        if (!res.ok) throw new Error((await res.json()).error);
        row.style.transition = 'opacity 0.3s, transform 0.3s';
        row.style.opacity    = '0';
        row.style.transform  = 'translateX(20px)';
        setTimeout(function() { row.remove(); }, 300);
        showToast('Removed', name + ' has been removed from inventory.', 'danger');
        logActivity('medicine-delete', 'Medicine Removed', name + ' removed from inventory');
    } catch (err) {
        showToast('Error', err.message, 'danger');
    }
}

// Also update MEDICINES array for sales page from API on load
async function syncMedicinesForSales() {
    if (!document.getElementById('sale-search')) return;
    try {
        const res  = await fetch(API);
        const data = await res.json();
        MEDICINES.length = 0;
        data.forEach(function(m) {
            if (m.status === 'active') {
                MEDICINES.push({
                    id:        m.id,
                    name:      m.name,
                    category:  m.category,
                    form_type: m.form_type || 'tablet',
                    dosage:    m.dosage    || '',
                    price:     parseFloat(m.price),
                    stock:     m.quantity,
                    max_stock: m.max_stock || m.quantity
                });
            }
        });
    } catch (e) { /* stay with hardcoded fallback */ }
}

// ── Inventory: Stock level filter ────────────────────────────────────────────
function filterByStock(stock, btn) {
    document.querySelectorAll('.stock-filter').forEach(b => b.classList.remove('active-stock-filter'));
    if (btn) btn.classList.add('active-stock-filter');

    const rows = document.querySelectorAll('#inventory-table tbody tr');
    rows.forEach(row => {
        if (stock === 'all') { row.style.display = ''; return; }
        const cell = row.querySelector('.qty-cell');
        const rowStock = cell ? cell.getAttribute('data-stock-status') : '';
        row.style.display = rowStock === stock ? '' : 'none';
    });
}

// ── Inventory: Status filter ──────────────────────────────────────────────────
function filterByStatus(filter, btn) {
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active-filter'));
    if (btn) btn.classList.add('active-filter');

    const rows = document.querySelectorAll('#inventory-table tbody tr');
    rows.forEach(row => {
        const status = row.getAttribute('data-status');
        if (filter === 'all' || status === filter) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Apply filter from URL query param (used by dashboard notification links)
function applyUrlFilter() {
    const params = new URLSearchParams(window.location.search);
    const filter = params.get('filter');
    if (filter) {
        const btn = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
        filterByStatus(filter, btn);
    }
}

// ── Inventory: Action dropdown menu ──────────────────────────────────────────
function toggleActionMenu(editBtn) {
    const wrap = editBtn.closest('.action-dropdown-wrap');
    const menu = wrap.querySelector('.action-menu');
    const isOpen = menu.classList.contains('open');

    // Close all open menus first
    document.querySelectorAll('.action-menu.open').forEach(m => m.classList.remove('open'));

    if (!isOpen) menu.classList.add('open');
}

// Close action menus when clicking outside — handled by unified click listener above

function setAvailability(btn, status) {
    const row = btn.closest('tr');
    const statusCell = row.querySelector('.status-badge');
    const menu = btn.closest('.action-menu');

    if (status === 'available') {
        statusCell.className = 'status-badge active';
        statusCell.innerHTML = '<i class="fas fa-circle"></i> Active';
        row.setAttribute('data-status', 'active');
    } else {
        statusCell.className = 'status-badge inactive';
        statusCell.innerHTML = '<i class="fas fa-circle"></i> Unavailable';
        row.setAttribute('data-status', 'inactive');
    }

    menu.classList.remove('open');
}

// Store reference to the row being edited for add-stock (legacy — kept for openAddStock)
let _stockTargetRow = null;

function openAddStock(btn) {
    // Redirect to the API-backed version if we have a data-id
    const row = btn.closest('tr');
    const id  = row ? row.getAttribute('data-id') : null;
    if (id) { openAddStockById(id, btn); return; }
    // Fallback (should not happen)
    _stockTargetRow = row;
    openModal('add-stock-modal');
}

// ── Toast notification ────────────────────────────────────────────────────────
function showToast(title, message, type) {
    type = type || 'success';
    var container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    var icons = { success: 'fa-check-circle', danger: 'fa-times-circle', warning: 'fa-exclamation-circle', info: 'fa-info-circle' };
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.innerHTML =
        '<i class="fas ' + (icons[type] || icons.success) + ' toast-icon"></i>' +
        '<div class="toast-body"><strong>' + title + '</strong><span>' + message + '</span></div>' +
        '<button class="toast-close" onclick="this.closest(\'.toast\').remove()">\u00d7</button>';
    container.appendChild(toast);
    requestAnimationFrame(function() { requestAnimationFrame(function() { toast.classList.add('show'); }); });
    setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() { if (toast.parentNode) toast.remove(); }, 350);
    }, 3500);
}

// ── User Management (DB-backed) ───────────────────────────────────────────────
var _editingRow    = null;
var _editingUserId = null;

function formatLastLogin(dt) {
    if (!dt) return 'Never';
    var d = new Date(dt);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
           ', ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function renderUserRow(u) {
    var initial   = u.full_name.charAt(0).toUpperCase();
    var roleLabel = u.role === 'admin' ? 'Admin' : 'Staff';
    var roleIcon  = u.role === 'admin' ? 'fa-user-shield' : 'fa-user-nurse';
    var statusCls = u.status === 'active' ? 'active' : 'inactive';
    var statusLbl = u.status === 'active' ? 'Active' : 'Inactive';
    var tr = document.createElement('tr');
    tr.setAttribute('data-user-id', u.id);
    tr.innerHTML =
        '<td><div class="user-cell"><div class="user-avatar ' + u.role + '">' + initial + '</div>' +
        '<span>' + u.full_name + '</span></div></td>' +
        '<td><strong>' + u.username + '</strong></td>' +
        '<td><span class="role-badge ' + u.role + '"><i class="fas ' + roleIcon + '"></i> ' + roleLabel + '</span></td>' +
        '<td><div class="password-cell">' +
        '<span class="password-mask" id="pwd-' + u.id + '">\u00b7\u00b7\u00b7\u00b7\u00b7\u00b7\u00b7\u00b7</span>' +
        '<button class="btn-icon small" onclick="toggleUserPassword(\'' + u.id + '\',\'' + u.password + '\')" title="Show/Hide Password">' +
        '<i class="fas fa-eye" id="eye-' + u.id + '"></i></button></div></td>' +
        '<td><span class="status-badge ' + statusCls + '"><i class="fas fa-circle"></i> ' + statusLbl + '</span></td>' +
        '<td>' + formatLastLogin(u.last_login) + '</td>' +
        '<td>' +
        '<button class="btn-icon edit" title="Edit" onclick="openEditUser(this)"><i class="fas fa-edit"></i></button>' +
        '<button class="btn-icon delete" title="Delete" onclick="confirmDeleteUser(this)"><i class="fas fa-trash"></i></button>' +
        '</td>';
    return tr;
}

async function loadUsers() {
    var tbody = document.getElementById('users-tbody');
    if (!tbody) return;
    try {
        var res  = await fetch('/api/users');
        var data = await res.json();
        tbody.innerHTML = '';
        data.forEach(function(u) { tbody.appendChild(renderUserRow(u)); });
    } catch (err) {
        console.error('Failed to load users:', err);
    }
}

async function saveNewUser() {
    var fullName = document.getElementById('new-full-name').value.trim();
    var username = document.getElementById('new-username').value.trim();
    var role     = document.getElementById('new-role').value;
    var password = document.getElementById('new-user-password').value;

    if (!fullName || !username || !password) {
        showToast('Missing Fields', 'Please fill in all required fields.', 'warning');
        return;
    }
    try {
        var res  = await fetch('/api/users', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ full_name: fullName, username: username, password: password, role: role })
        });
        var data = await res.json();
        if (!res.ok) { showToast('Error', data.error, 'danger'); return; }

        var tbody = document.getElementById('users-tbody');
        if (tbody) tbody.appendChild(renderUserRow(data));

        closeModal('add-user-modal');
        document.getElementById('new-full-name').value      = '';
        document.getElementById('new-username').value       = '';
        document.getElementById('new-user-password').value  = '';
        document.getElementById('new-role').value           = 'staff';
        showToast('User Added', fullName + ' has been added as ' + (role === 'admin' ? 'Admin' : 'Staff') + '.', 'success');
        logActivity('user-add', 'User Added', fullName + ' (@' + username + ') added as ' + (role === 'admin' ? 'Admin' : 'Staff'));
    } catch (err) {
        showToast('Error', err.message, 'danger');
    }
}

function openEditUser(btn) {
    _editingRow    = btn.closest('tr');
    _editingUserId = _editingRow.getAttribute('data-user-id');
    var cells      = _editingRow.querySelectorAll('td');
    document.getElementById('edit-full-name').value = cells[0].querySelector('span').textContent.trim();
    document.getElementById('edit-username').value  = cells[1].querySelector('strong').textContent.trim();
    document.getElementById('edit-role').value      = cells[2].querySelector('.role-badge').classList.contains('admin') ? 'admin' : 'staff';
    document.getElementById('edit-password').value  = '';
    openModal('edit-user-modal');
}

async function saveEditUser() {
    if (!_editingUserId) return;
    var fullName = document.getElementById('edit-full-name').value.trim();
    var username = document.getElementById('edit-username').value.trim();
    var role     = document.getElementById('edit-role').value;
    var password = document.getElementById('edit-password').value;

    if (!fullName || !username) {
        showToast('Missing Fields', 'Full name and username are required.', 'warning');
        return;
    }
    try {
        var body = { full_name: fullName, username: username, role: role, status: 'active' };
        if (password) body.password = password;

        var res  = await fetch('/api/users/' + _editingUserId, {
            method:  'PUT',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(body)
        });
        var data = await res.json();
        if (!res.ok) { showToast('Error', data.error, 'danger'); return; }

        // Replace the row in-place
        var newRow = renderUserRow(data);
        _editingRow.replaceWith(newRow);

        closeModal('edit-user-modal');
        _editingRow    = null;
        _editingUserId = null;
        showToast('User Updated', fullName + '\'s account has been updated.', 'success');
        logActivity('user-update', 'User Updated', fullName + ' (@' + username + ') account updated');
    } catch (err) {
        showToast('Error', err.message, 'danger');
    }
}

function confirmDeleteUser(btn) {
    var row      = btn.closest('tr');
    var userId   = row.getAttribute('data-user-id');
    var fullName = row.querySelector('.user-cell span').textContent.trim();
    var username = row.querySelector('td:nth-child(2) strong').textContent.trim();

    document.getElementById('delete-user-name').textContent     = fullName;
    document.getElementById('delete-user-username').textContent = '@' + username;

    document.getElementById('confirm-delete-btn').onclick = async function() {
        try {
            var res = await fetch('/api/users/' + userId, { method: 'DELETE' });
            if (!res.ok) { showToast('Error', (await res.json()).error, 'danger'); return; }
            row.style.transition = 'opacity 0.3s, transform 0.3s';
            row.style.opacity    = '0';
            row.style.transform  = 'translateX(20px)';
            setTimeout(function() { row.remove(); }, 300);
            closeModal('delete-confirm-modal');
            showToast('User Removed', fullName + ' has been removed.', 'danger');
            logActivity('user-delete', 'User Removed', fullName + ' (@' + username + ') removed');
        } catch (err) {
            showToast('Error', err.message, 'danger');
        }
    };
    openModal('delete-confirm-modal');
}

function toggleEditPassword() {
    var input   = document.getElementById('edit-password');
    var eyeIcon = document.getElementById('edit-user-eye');
    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        eyeIcon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// ── Inventory: Edit Medicine ──────────────────────────────────────────────────
var _editingMedicineId = null;

function openEditMedicineModal(medicineId) {
    _editingMedicineId = medicineId;
    
    // Find the medicine in the table
    const row = document.querySelector('#inventory-table tr[data-id="' + medicineId + '"]');
    if (!row) return;
    
    // Fetch the full medicine details from API
    fetch(API + '/' + medicineId)
        .then(res => res.json())
        .then(med => {
            // Populate the form
            document.getElementById('edit-med-name').value = med.name;
            document.getElementById('edit-med-category').value = med.category;
            document.getElementById('edit-med-form-type').value = med.form_type || 'tablet';
            
            // Set active form type button
            document.querySelectorAll('#edit-medicine-modal .form-type-btn').forEach(b => b.classList.remove('active'));
            const activeBtn = document.querySelector('#edit-medicine-modal .form-type-btn[data-value="' + (med.form_type || 'tablet') + '"]');
            if (activeBtn) activeBtn.classList.add('active');
            
            // Parse dosage
            let dosageVal = '';
            let dosageUnit = 'mg';
            if (med.dosage) {
                const match = med.dosage.match(/^([\d.]+)(.+)$/);
                if (match) {
                    dosageVal = match[1];
                    dosageUnit = match[2];
                }
            }
            document.getElementById('edit-med-dosage-value').value = dosageVal;
            document.getElementById('edit-med-dosage-unit').value = dosageUnit;
            
            document.getElementById('edit-med-quantity').value = med.quantity;
            document.getElementById('edit-med-price').value = med.price;
            document.getElementById('edit-med-manufactured').value = med.manufactured || '';
            document.getElementById('edit-med-expiration').value = med.expiration || '';
            
            // Calculate and display shelf life info
            updateShelfLifeInfo();
            
            openModal('edit-medicine-modal');
        })
        .catch(err => {
            showToast('Error', 'Failed to load medicine details: ' + err.message, 'danger');
        });
}

function selectFormTypeEdit(value, btn) {
    document.querySelectorAll('#edit-medicine-modal .form-type-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('edit-med-form-type').value = value;
    
    // Adjust dosage unit based on form type
    const unitSelect = document.getElementById('edit-med-dosage-unit');
    if (value === 'syrup' || value === 'drops') {
        unitSelect.value = 'ml';
    } else if (value === 'cream') {
        unitSelect.value = 'g';
    } else {
        unitSelect.value = 'mg';
    }
}

function updateShelfLifeInfo() {
    const manufactured = document.getElementById('edit-med-manufactured').value;
    const expiration = document.getElementById('edit-med-expiration').value;
    
    const shelfLifeEl = document.getElementById('shelf-life-info');
    const daysRemainingEl = document.getElementById('days-remaining-info');
    
    if (manufactured && expiration) {
        const mfgDate = new Date(manufactured);
        const expDate = new Date(expiration);
        const shelfLife = Math.floor((expDate - mfgDate) / (1000 * 60 * 60 * 24));
        
        if (shelfLife < 0) {
            shelfLifeEl.textContent = '⚠️ Expiration date cannot be before manufactured date';
            shelfLifeEl.style.color = 'var(--danger)';
        } else {
            shelfLifeEl.textContent = '📦 Shelf Life: ' + shelfLife + ' days';
            shelfLifeEl.style.color = 'var(--text-light)';
        }
    } else {
        shelfLifeEl.textContent = '';
    }
    
    if (expiration) {
        const expDate = new Date(expiration);
        const today = new Date();
        const daysLeft = Math.floor((expDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysLeft < 0) {
            daysRemainingEl.textContent = '⚠️ Expired ' + Math.abs(daysLeft) + ' days ago';
            daysRemainingEl.style.color = 'var(--danger)';
        } else if (daysLeft === 0) {
            daysRemainingEl.textContent = '⚠️ Expires today';
            daysRemainingEl.style.color = 'var(--danger)';
        } else if (daysLeft <= 90) {
            daysRemainingEl.textContent = '⏰ Expires in ' + daysLeft + ' days';
            daysRemainingEl.style.color = 'var(--warning)';
        } else {
            daysRemainingEl.textContent = '✓ Expires in ' + daysLeft + ' days';
            daysRemainingEl.style.color = 'var(--success)';
        }
    } else {
        daysRemainingEl.textContent = '';
    }
}

// Update shelf life info for Add Medicine modal
function updateAddShelfLifeInfo() {
    const manufactured = document.getElementById('med-manufactured').value;
    const expiration = document.getElementById('med-expiration').value;
    
    const shelfLifeEl = document.getElementById('add-shelf-life-info');
    const daysRemainingEl = document.getElementById('add-days-remaining-info');
    
    if (manufactured && expiration) {
        const mfgDate = new Date(manufactured);
        const expDate = new Date(expiration);
        const shelfLife = Math.floor((expDate - mfgDate) / (1000 * 60 * 60 * 24));
        
        if (shelfLife < 0) {
            shelfLifeEl.textContent = '⚠️ Expiration date cannot be before manufactured date';
            shelfLifeEl.style.color = 'var(--danger)';
        } else {
            shelfLifeEl.textContent = '📦 Shelf Life: ' + shelfLife + ' days';
            shelfLifeEl.style.color = 'var(--text-light)';
        }
    } else {
        shelfLifeEl.textContent = '';
    }
    
    if (expiration) {
        const expDate = new Date(expiration);
        const today = new Date();
        const daysLeft = Math.floor((expDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysLeft < 0) {
            daysRemainingEl.textContent = '⚠️ Expired ' + Math.abs(daysLeft) + ' days ago';
            daysRemainingEl.style.color = 'var(--danger)';
        } else if (daysLeft === 0) {
            daysRemainingEl.textContent = '⚠️ Expires today';
            daysRemainingEl.style.color = 'var(--danger)';
        } else if (daysLeft <= 90) {
            daysRemainingEl.textContent = '⏰ Expires in ' + daysLeft + ' days';
            daysRemainingEl.style.color = 'var(--warning)';
        } else {
            daysRemainingEl.textContent = '✓ Expires in ' + daysLeft + ' days';
            daysRemainingEl.style.color = 'var(--success)';
        }
    } else {
        daysRemainingEl.textContent = '';
    }
}

async function saveEditMedicine() {
    const id = _editingMedicineId;
    if (!id) return;
    
    const name = document.getElementById('edit-med-name').value.trim();
    const category = document.getElementById('edit-med-category').value;
    const form_type = document.getElementById('edit-med-form-type').value;
    const dosageVal = document.getElementById('edit-med-dosage-value').value.trim();
    const dosageUnit = document.getElementById('edit-med-dosage-unit').value;
    const dosage = dosageVal ? dosageVal + dosageUnit : null;
    const quantity = parseInt(document.getElementById('edit-med-quantity').value);
    const price = parseFloat(document.getElementById('edit-med-price').value);
    const manufactured = document.getElementById('edit-med-manufactured').value;
    const expiration = document.getElementById('edit-med-expiration').value;
    
    if (!name || !category || !form_type || isNaN(quantity) || isNaN(price) || !manufactured || !expiration) {
        showToast('Missing Fields', 'Please fill in all required fields.', 'warning');
        return;
    }
    
    // Validate that expiration is after manufactured date
    const mfgDate = new Date(manufactured);
    const expDate = new Date(expiration);
    if (expDate <= mfgDate) {
        showToast('Invalid Dates', 'Expiration date must be after manufactured date.', 'warning');
        return;
    }
    
    try {
        const res = await fetch(API + '/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, category, form_type, dosage, quantity, price, manufactured, expiration })
        });
        if (!res.ok) throw new Error((await res.json()).error);
        
        closeModal('edit-medicine-modal');
        _editingMedicineId = null;
        
        await loadInventory();
        showToast('Medicine Updated', name + ' has been updated.', 'success');
        logActivity('medicine-update', 'Medicine Updated', name + ' details updated');
    } catch (err) {
        showToast('Error', err.message, 'danger');
    }
}

// Add click handler to inventory table rows
document.addEventListener('click', function(e) {
    // Check if clicked on inventory table row
    const row = e.target.closest('#inventory-table tbody tr');
    if (!row) return;
    
    // Don't open detail modal if clicking on action buttons
    if (e.target.closest('.action-dropdown-wrap') || e.target.closest('.btn-icon')) return;
    
    const medicineId = row.getAttribute('data-id');
    if (medicineId) {
        openEditMedicineModal(medicineId);
    }
});

// Update shelf life when dates change in edit modal
document.addEventListener('change', function(e) {
    if (e.target.id === 'edit-med-manufactured' || e.target.id === 'edit-med-expiration') {
        updateShelfLifeInfo();
    }
    // Update shelf life when dates change in add medicine modal
    if (e.target.id === 'med-manufactured' || e.target.id === 'med-expiration') {
        updateAddShelfLifeInfo();
    }
});

// Animate cards and panels on page load
function animateOnScroll() {
    var elements = document.querySelectorAll('.card, .panel');
    if (!elements.length) return;
    elements.forEach(function(el, index) {
        el.style.opacity   = '0';
        el.style.transform = 'translateY(14px)';
        el.style.transition = 'opacity 0.35s ease ' + (index * 70) + 'ms, transform 0.35s ease ' + (index * 70) + 'ms';
        requestAnimationFrame(function() { requestAnimationFrame(function() {
            el.style.opacity   = '1';
            el.style.transform = 'translateY(0)';
        }); });
    });
}

// Run animations on page load
document.addEventListener('DOMContentLoaded', function() {
    animateOnScroll();
    applyUrlFilter();

    // ── Real-time clock ───────────────────────────────────────────────────────
    function updateClock() {
        var now      = new Date();
        var timeEl   = document.getElementById('clock-time');
        var dateEl   = document.getElementById('clock-date');
        if (!timeEl || !dateEl) return;

        var hours   = now.getHours();
        var minutes = now.getMinutes();
        var seconds = now.getSeconds();
        var ampm    = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        timeEl.textContent =
            String(hours).padStart(2, '0') + ':' +
            String(minutes).padStart(2, '0') + ':' +
            String(seconds).padStart(2, '0') + ' ' + ampm;

        var days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        dateEl.textContent =
            days[now.getDay()] + ', ' +
            months[now.getMonth()] + ' ' +
            now.getDate() + ', ' +
            now.getFullYear();
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Load inventory from API
    if (document.getElementById('inventory-table')) {
        loadInventory();
    }

    // Load today's sales from DB
    if (document.getElementById('sales-history-body')) {
        loadTodaySales();
    }

    // Load dashboard summary cards from DB
    if (document.getElementById('dashboard-sales-today')) {
        loadDashboardSummary();
        loadNotifications();
    }

    // Load users from API
    if (document.getElementById('users-tbody')) {
        loadUsers();
    }

    // Load dashboard activities
    if (document.getElementById('activity-list')) {
        loadActivities();
    }

    // Sync medicines for sales page
    syncMedicinesForSales();

    // Inventory search
    var searchInput = document.getElementById('search-inventory');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            var term = this.value.toLowerCase();
            document.querySelectorAll('#inventory-table tbody tr').forEach(function(row) {
                row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
            });
        });
    }
});
