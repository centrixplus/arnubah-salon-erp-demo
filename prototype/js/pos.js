// Live POS demo with commission engine

const SERVICES = [
  { id: 's1', name: 'Haircut',          price:  5.000, dur: '30 min', icon: '💇‍♂️', commission: 30 },
  { id: 's2', name: 'Beard Trim',       price:  3.000, dur: '15 min', icon: '🧔',     commission: 30 },
  { id: 's3', name: 'Hair Color',       price: 15.000, dur: '60 min', icon: '🎨',     commission: 25 },
  { id: 's4', name: 'Kids Haircut',     price:  3.500, dur: '20 min', icon: '👦',     commission: 35 },
  { id: 's5', name: 'Shave (Royal)',    price:  6.000, dur: '25 min', icon: '🪒',     commission: 35 },
  { id: 's6', name: 'Hair Wash',        price:  2.000, dur: '10 min', icon: '🚿',     commission: 25 },
  { id: 's7', name: 'Combo Pkg',        price: 12.000, dur: '60 min', icon: '✨',     commission: 30 },
  { id: 's8', name: 'Facial Cleanup',   price:  8.000, dur: '30 min', icon: '🧖',     commission: 30 },
];
const PRODUCTS = [
  { id: 'p1', name: 'Beard Oil 50ml',     price:  4.500, icon: '🧴', isProduct: true },
  { id: 'p2', name: 'Argan Shampoo 250ml', price: 6.000, icon: '🧴', isProduct: true },
  { id: 'p3', name: 'Hair Gel 100ml',     price:  3.000, icon: '🧴', isProduct: true },
  { id: 'p4', name: 'After Shave 100ml',  price:  5.500, icon: '🧴', isProduct: true },
];
const BARBERS = [
  { id: 'b1', name: 'Mohamed Ali',     branch: 'Salmiya', rate: 30 },
  { id: 'b2', name: 'Ahmed Hassan',    branch: 'Avenues', rate: 32 },
  { id: 'b3', name: 'Sari Khalil',     branch: 'Hawalli', rate: 28 },
  { id: 'b4', name: 'Khalid Al-Rashed',branch: 'Salmiya', rate: 30 },
  { id: 'b5', name: 'Yousef Mansour',  branch: 'Jahra',   rate: 25 },
];
// Special "open queue" entry — assigned to whichever barber claims the ticket
const QUEUE_OPTION = { id: 'queue', name: '🎫 From open queue (any barber)', branch: '—', rate: 0 };

let cart = [];
let payment = 'cash';
let discount = 0;
let invoiceCounter = 2842;

const $ = (s) => document.querySelector(s);
const fmt = (n) => n.toFixed(3);

function renderServices() {
  const grid = $('#service-grid');
  grid.innerHTML = '';
  SERVICES.forEach(s => {
    const card = document.createElement('div');
    card.className = 'service-card';
    card.innerHTML = `
      <div class="ico">${s.icon}</div>
      <div class="name">${s.name}</div>
      <div class="dur">${s.dur}</div>
      <div class="price">${fmt(s.price)} KWD</div>`;
    card.onclick = () => addToCart(s, false);
    grid.appendChild(card);
  });
}

function renderProducts() {
  const grid = $('#product-grid');
  grid.innerHTML = '';
  PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'service-card product';
    card.innerHTML = `
      <div class="ico">${p.icon}</div>
      <div class="name">${p.name}</div>
      <div class="price">${fmt(p.price)} KWD</div>`;
    card.onclick = () => addToCart(p, true);
    grid.appendChild(card);
  });
}

function addToCart(item, isProduct) {
  cart.push({
    uid: Date.now() + Math.random(),
    id: item.id,
    name: item.name,
    price: item.price,
    isProduct,
    // Default to "from queue" — cashier picks specific barber if customer pre-selected one
    barberId: isProduct ? null : 'queue',
    commissionPct: isProduct ? 0 : (item.commission || 30),
  });
  renderCart();
}

function removeItem(uid) {
  cart = cart.filter(i => i.uid !== uid);
  renderCart();
}

function setBarber(uid, barberId) {
  const item = cart.find(i => i.uid === uid);
  if (item) item.barberId = barberId;
  renderCart();
}

function renderCart() {
  const wrap = $('#cart-items');
  if (cart.length === 0) {
    wrap.innerHTML = `<div class="cart-empty">
      🛒<br><br>Click services or products on the left to add them.<br><br>
      <small>Each service requires assigning a barber for commission tracking.</small>
    </div>`;
  } else {
    wrap.innerHTML = '';
    cart.forEach(item => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      const barberSelect = item.isProduct ? '<div class="meta">Product · no barber</div>' :
        `<select class="field" onchange="setBarber(${item.uid},this.value)">
          <option value="queue" ${item.barberId==='queue'?'selected':''}>${QUEUE_OPTION.name}</option>
          <optgroup label="── Pre-selected barber ──">
            ${BARBERS.map(b => `<option value="${b.id}" ${b.id===item.barberId?'selected':''}>${b.name} (${b.branch})</option>`).join('')}
          </optgroup>
        </select>`;
      const flowNote = item.isProduct ? '' :
        (item.barberId === 'queue'
          ? `<div class="meta" style="margin-top:3px;color:#d4a017;">⚡ Open queue — barber who claims earns ${item.commissionPct}%</div>`
          : `<div class="meta" style="margin-top:3px;">✓ Pre-selected · Commission: ${item.commissionPct}%</div>`);
      row.innerHTML = `
        <div>
          <div class="name">${item.name}</div>
          ${barberSelect}
          ${flowNote}
        </div>
        <div style="text-align:right;">
          <div class="price">${fmt(item.price)}</div>
          <button class="rm" onclick="removeItem(${item.uid})" title="Remove">✕</button>
        </div>`;
      wrap.appendChild(row);
    });
  }

  const subtotal = cart.reduce((s,i) => s + i.price, 0);
  const discountAmt = subtotal * (discount/100);
  const afterDiscount = subtotal - discountAmt;
  const total = afterDiscount;

  $('#sum-subtotal').textContent = fmt(subtotal);
  $('#sum-discount').textContent = fmt(discountAmt);
  $('#sum-total').textContent = fmt(total);
  $('#cart-count').textContent = cart.length;

  $('#btn-pay').disabled = cart.length === 0;
  $('#btn-pay').style.opacity = cart.length === 0 ? '0.5' : '1';
}

function setPayment(mode) {
  payment = mode;
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  $('#pay-' + mode).classList.add('active');
}

function setDiscount(v) {
  discount = parseFloat(v) || 0;
  renderCart();
}

function generateInvoice() {
  if (cart.length === 0) return;

  const subtotal = cart.reduce((s,i) => s + i.price, 0);
  const discountAmt = subtotal * (discount/100);
  const total = subtotal - discountAmt;
  const invNo = 'INV-' + (invoiceCounter++);
  const date = new Date().toLocaleString('en-GB', { dateStyle:'medium', timeStyle:'short' });

  // Commission calculations — "queue" tickets stay unassigned until claimed
  const commissionByBarber = {};
  let queueLiability = 0;
  cart.forEach(item => {
    if (item.isProduct) return;
    const itemAfterDiscount = item.price * (1 - discount/100);
    const com = itemAfterDiscount * item.commissionPct / 100;
    if (item.barberId === 'queue') {
      queueLiability += com;
      return;
    }
    if (!commissionByBarber[item.barberId]) {
      const b = BARBERS.find(x => x.id === item.barberId);
      commissionByBarber[item.barberId] = { name: b.name, branch: b.branch, total: 0, items: [] };
    }
    commissionByBarber[item.barberId].total += com;
    commissionByBarber[item.barberId].items.push({ name: item.name, com });
  });

  let receipt = `<div class="receipt">
    <div class="center"><strong>ARNUBAH &amp; DABDOOB</strong><br>Salmiya Branch · Salem Mubarak St<br>Tel: +965 2257 1855</div>
    <hr>
    <div class="row"><span>Invoice:</span><strong>${invNo}</strong></div>
    <div class="row"><span>Date:</span><span>${date}</span></div>
    <div class="row"><span>Cashier:</span><span>Admin</span></div>
    <hr>`;

  cart.forEach(item => {
    let barber = '';
    if (!item.isProduct) {
      if (item.barberId === 'queue') {
        barber = ` <small style="color:#d4a017;">[⚡ from queue]</small>`;
      } else {
        barber = ` <small style="color:#888;">[${BARBERS.find(b=>b.id===item.barberId).name}]</small>`;
      }
    }
    receipt += `<div class="row"><span>${item.name}${barber}</span><span>${fmt(item.price)}</span></div>`;
  });

  receipt += `<hr>
    <div class="row"><span>Subtotal:</span><span>${fmt(subtotal)} KWD</span></div>
    ${discount>0 ? `<div class="row"><span>Discount (${discount}%):</span><span>- ${fmt(discountAmt)} KWD</span></div>` : ''}
    <div class="row" style="font-size:14px;font-weight:700;color:#714B67;"><span>TOTAL:</span><span>${fmt(total)} KWD</span></div>
    <hr>
    <div class="row"><span>Payment:</span><strong>${payment.toUpperCase()}</strong></div>
    <div class="center" style="margin-top:8px;font-size:11px;">Thank you for visiting!<br>www.arnubah.com</div>
  </div>`;

  let commissionHtml = '<div class="commission-box"><div class="title">💰 Commission Liability Recorded</div>';
  let totalCom = 0;
  Object.values(commissionByBarber).forEach(b => {
    commissionHtml += `<div style="font-size:12px;margin-bottom:4px;"><strong>${b.name}</strong> <small style="color:#888;">(${b.branch})</small> — <strong style="color:#714B67;">${fmt(b.total)} KWD</strong> <small style="color:#666;">· pre-selected</small></div>`;
    totalCom += b.total;
  });
  if (queueLiability > 0) {
    commissionHtml += `<div style="font-size:12px;margin-bottom:4px;background:#fff7e6;padding:6px 8px;border-radius:4px;border-left:3px solid #d4a017;">
      <strong>⚡ Open queue commission</strong> — <strong style="color:#714B67;">${fmt(queueLiability)} KWD</strong>
      <div style="color:#666;margin-top:2px;">Held in suspense — credited to whichever barber claims the ticket from the queue screen.</div>
    </div>`;
    totalCom += queueLiability;
  }
  commissionHtml += `<div style="border-top:1px dashed #d4b97a;margin-top:6px;padding-top:6px;font-size:12px;"><strong>Total commission posted:</strong> ${fmt(totalCom)} KWD <small style="color:#888;">→ Payroll module</small></div></div>`;

  $('#invoice-body').innerHTML = receipt + commissionHtml;
  $('#modal').classList.add('show');
}

function closeModal() {
  $('#modal').classList.remove('show');
  cart = [];
  discount = 0;
  $('#discount-input').value = 0;
  setPayment('cash');
  renderCart();
}

window.addEventListener('DOMContentLoaded', () => {
  renderServices();
  renderProducts();
  renderCart();
  setPayment('cash');
});
