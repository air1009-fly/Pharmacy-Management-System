// Six D's Pharmacy — API client
// All calls go to the Express backend at localhost:3000

const API = 'http://localhost:3000/api';

// ── Medicines ─────────────────────────────────────────────────────────────────

async function apiGetMedicines() {
    const res = await fetch(`${API}/medicines`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function apiAddMedicine(data) {
    const res = await fetch(`${API}/medicines`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function apiUpdateMedicine(id, data) {
    const res = await fetch(`${API}/medicines/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(data)
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function apiAddStock(id, addQty, expiration, availability) {
    const res = await fetch(`${API}/medicines/${id}/stock`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ addQty, expiration, availability })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function apiSetAvailability(id, availability) {
    const res = await fetch(`${API}/medicines/${id}/availability`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ availability })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function apiDeleteMedicine(id) {
    const res = await fetch(`${API}/medicines/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}
