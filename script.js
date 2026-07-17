/* =============== STATE =============== */
let currentUser = null;
let wallet = 128.00;

const accounts = {
  'thabo.mokoena@example.com': { password: 'password123', name: 'Thabo Mokoena' }
};

const routes = [
  { id: 'A12', name: 'Route A12 — Hatfield ↔ CBD', stops: '12 stops', freq: 'Every 15 min', price: 15.00, dot: '#f0a832' },
  { id: 'B04', name: 'Route B04 — Sunnyside ↔ Menlyn', stops: '9 stops', freq: 'Every 20 min', price: 18.50, dot: '#5cb63a' },
  { id: 'C21', name: 'Route C21 — Centurion ↔ Pretoria North', stops: '16 stops', freq: 'Every 25 min', price: 22.00, dot: '#5cb63a' },
  { id: 'D07', name: 'Route D07 — Mamelodi ↔ CBD', stops: '14 stops', freq: 'Every 18 min', price: 19.00, dot: '#8a63d2' }
];
let selectedRoute = routes[0];

/* =============== AUTH =============== */
function showAuth(which){
  document.getElementById('login-error').classList.remove('show');
  document.getElementById('register-error').classList.remove('show');
  document.getElementById('form-login').classList.toggle('active', which === 'login');
  document.getElementById('form-register').classList.toggle('active', which === 'register');
  document.querySelectorAll('.auth-toggle button').forEach((b, i) => {
    b.classList.toggle('active', (which === 'login' && i === 0) || (which === 'register' && i === 1));
  });
}

function handleLogin(e){
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const account = accounts[email];
  const errorEl = document.getElementById('login-error');
  if(!account || account.password !== password){
    errorEl.textContent = 'Email/phone or password is incorrect. Please try again.';
    errorEl.classList.add('show');
    return false;
  }
  errorEl.classList.remove('show');
  signIn(email, account);
  return false;
}

function handleRegister(e){
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const password2 = document.getElementById('reg-password2').value;
  const errorEl = document.getElementById('register-error');
  if(accounts[email]){
    errorEl.textContent = 'An account with this email or number already exists. Please log in instead.';
    errorEl.classList.add('show');
    return false;
  }
  if(password !== password2){
    errorEl.textContent = 'Passwords do not match.';
    errorEl.classList.add('show');
    return false;
  }
  errorEl.classList.remove('show');
  accounts[email] = { password, name };
  signIn(email, accounts[email]);
  return false;
}

function signIn(email, account){
  currentUser = email;
  document.getElementById('auth').classList.remove('active');
  document.getElementById('app').classList.add('active');
  document.getElementById('home-greeting').textContent = 'Good afternoon, ' + account.name.split(' ')[0] + '.';
  document.getElementById('support-email').textContent = email;
  showTab('home');
}

function handleLogout(){
  currentUser = null;
  document.getElementById('app').classList.remove('active');
  document.getElementById('auth').classList.add('active');
  document.getElementById('login-password').value = '';
  showAuth('login');
}

/* =============== TABS =============== */
function showTab(name){
  document.querySelectorAll('nav.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.getElementById('tabs').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if(!btn) return;
  showTab(btn.dataset.tab);
});

/* =============== ACCOUNT MENU (kept simple: click avatar goes to Support) =============== */
function toggleAccountMenu(e){
  e.stopPropagation();
  showTab('support');
}

/* =============== BUY TICKET =============== */
function renderRoutes(filter){
  const list = document.getElementById('routeList');
  const term = (filter || '').toLowerCase();
  list.innerHTML = '';
  routes.filter(r => r.name.toLowerCase().includes(term)).forEach(r => {
    const row = document.createElement('div');
    row.className = 'route-row' + (selectedRoute.id === r.id ? ' selected' : '');
    row.onclick = () => { selectedRoute = r; renderRoutes(document.getElementById('routeSearch').value); updateFare(); };
    row.innerHTML = `
      <span class="radio-dot"></span>
      <div class="route-info">
        <div class="name"><span class="route-dot" style="background:${r.dot}"></span>${r.name}</div>
        <div class="meta">${r.stops} · ${r.freq}</div>
      </div>
      <div class="route-price">R${r.price.toFixed(2)}</div>`;
    list.appendChild(row);
  });
}
document.getElementById('routeSearch').addEventListener('input', e => renderRoutes(e.target.value));

function updateFare(){
  document.getElementById('fare-route').textContent = selectedRoute.id + ' · ' + selectedRoute.name.split('—')[1].trim();
  document.getElementById('fare-wallet').textContent = 'Wallet (R' + wallet.toFixed(2) + ')';
  document.getElementById('fare-total').textContent = 'R ' + selectedRoute.price.toFixed(2);
}

function confirmPurchase(){
  if(wallet < selectedRoute.price){
    alert('Insufficient wallet balance. Please top up first.');
    showTab('topup');
    return;
  }
  wallet -= selectedRoute.price;
  refreshBalances();
  updateFare();
  alert('Ticket purchased for ' + selectedRoute.name + '. QR ticket is ready in your account.');
}

/* =============== TOP UP =============== */
let selectedAmount = 100;
document.getElementById('amountGrid').addEventListener('click', e => {
  const opt = e.target.closest('.option');
  if(!opt) return;
  document.querySelectorAll('#amountGrid .option').forEach(o => o.classList.remove('selected'));
  opt.classList.add('selected');
  selectedAmount = parseInt(opt.dataset.amount, 10);
  document.getElementById('customAmount').value = '';
  updateTopupBtn();
});
document.getElementById('customAmount').addEventListener('input', e => {
  const v = parseFloat(e.target.value.replace(/[^\d.]/g, ''));
  if(!isNaN(v) && v > 0){
    document.querySelectorAll('#amountGrid .option').forEach(o => o.classList.remove('selected'));
    selectedAmount = v;
  }
  updateTopupBtn();
});
function updateTopupBtn(){
  document.getElementById('topupBtn').textContent = 'Top Up R ' + selectedAmount.toFixed(2);
}

document.getElementById('payMethods').addEventListener('click', e => {
  const pm = e.target.closest('.pm');
  if(!pm) return;
  document.querySelectorAll('#payMethods .pm').forEach(o => o.classList.remove('selected'));
  pm.classList.add('selected');
});

function doTopUp(){
  wallet += selectedAmount;
  refreshBalances();
  updateFare();
  alert('R ' + selectedAmount.toFixed(2) + ' added to your wallet.');
}

function refreshBalances(){
  document.getElementById('home-balance').textContent = 'R ' + wallet.toFixed(2);
  document.getElementById('topup-balance').textContent = 'R ' + wallet.toFixed(2);
}

/* =============== INIT =============== */
renderRoutes('');
updateFare();
updateTopupBtn();
refreshBalances();
