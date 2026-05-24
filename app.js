/**
 * DriveFlow Role-Aware Frontend Engine
 * Mirrors the C modules:
 * Member 1 -> FleetModule
 * Member 2 -> BookingModule
 * Member 3 -> SearchModule
 * Member 4 -> DatabaseModule
 * Member 5 -> Authentication, routing, and UI integration
 */

let activeFleet = [];
let currentRole = null;
let selectedCheckoutVehicle = null;

const MAX_VEHICLES = 100;
const TAX_RATE = 0.18;
const LATE_FEE_PER_DAY = 25.0;

const ADMIN_USERS = [{ username: "admin", password: "admin123" }];
const CUSTOMER_USERS = [
  { username: "customer", password: "customer123" },
  { username: "user", password: "user123" }
];

const INITIAL_MOCK_DATA = [
  { id: 101, model: "Tesla Model Y", category: "SUV", price_per_day: 120.00, is_rented: 0, plate_number: "TSLA2026" },
  { id: 102, model: "BMW 3 Series", category: "Sedan", price_per_day: 95.00, is_rented: 0, plate_number: "BMW330I" },
  { id: 103, model: "Mini Cooper S", category: "Hatchback", price_per_day: 75.00, is_rented: 1, plate_number: "MINI1969" },
  { id: 104, model: "Range Rover Sport", category: "SUV", price_per_day: 180.00, is_rented: 2, plate_number: "ROVER99" },
  { id: 105, model: "Audi A4", category: "Sedan", price_per_day: 110.00, is_rented: 0, plate_number: "AUDIA4L" }
];

const byId = (id) => document.getElementById(id);

const terminalBody = byId('terminal-body');
const fleetTableBody = byId('fleet-table-body');
const dbContentTextarea = byId('db-content');
const transactionLogTextarea = byId('transaction-log-content');
const metricTotal = byId('metric-total');
const metricAvailable = byId('metric-available');
const metricRented = byId('metric-rented');
const metricMaintenance = byId('metric-maintenance');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function sanitizeCsv(value) {
  return String(value).replaceAll(',', ' ').trim();
}

function getStatusLabel(status) {
  if (status === 0) return "Available";
  if (status === 1) return "Rented";
  return "Maintenance";
}

function cPrintf(text, type = 'output') {
  if (!terminalBody) return;

  const line = document.createElement('div');
  line.className = `term-line ${type}`;

  if (type === 'input') {
    line.innerHTML = `<span class="term-prompt">&gt;</span>${escapeHtml(text)}`;
  } else {
    line.textContent = text;
  }

  terminalBody.appendChild(line);
  terminalBody.scrollTop = terminalBody.scrollHeight;
}

function clearTerminal() {
  terminalBody.innerHTML = '';
  cPrintf('System trace cleared. Standing by...', 'system');
}

function serializeFleet() {
  return activeFleet
    .map(vehicle => `${vehicle.id},${vehicle.model},${vehicle.category},${vehicle.price_per_day.toFixed(2)},${vehicle.is_rented},${vehicle.plate_number}`)
    .join('\n');
}

function persistFleetSilently() {
  const fileContent = serializeFleet();
  localStorage.setItem('fleet.txt', fileContent);
  if (dbContentTextarea) {
    dbContentTextarea.value = fileContent;
  }
}

function syncTransactionTextarea() {
  if (transactionLogTextarea) {
    transactionLogTextarea.value = localStorage.getItem('transactions.txt') || '';
  }
}

/**
 * -------------------------------------------------------------
 * 1. DATABASE MODULE simulation - Member 4
 * -------------------------------------------------------------
 */
const DatabaseModule = {
  save_to_file: function() {
    cPrintf('Call save_to_file(fleet, fleet_count)', 'input');
    cPrintf('Opening fleet.txt for writing...', 'system');

    activeFleet.forEach(vehicle => {
      const line = `${vehicle.id},${vehicle.model},${vehicle.category},${vehicle.price_per_day.toFixed(2)},${vehicle.is_rented},${vehicle.plate_number}`;
      cPrintf(`  Writing: ${line}`, 'system');
    });

    persistFleetSilently();
    cPrintf('Fleet data saved to fleet.txt.', 'output');
  },

  load_from_file: function() {
    cPrintf('Call load_from_file(fleet, &fleet_count)', 'input');

    let rawData = localStorage.getItem('fleet.txt');
    if (!rawData) {
      cPrintf('No existing fleet.txt found in simulator local storage. Loading default system fleet...', 'system');
      rawData = INITIAL_MOCK_DATA
        .map(vehicle => `${vehicle.id},${vehicle.model},${vehicle.category},${vehicle.price_per_day.toFixed(2)},${vehicle.is_rented},${vehicle.plate_number}`)
        .join('\n');
      localStorage.setItem('fleet.txt', rawData);
    } else {
      cPrintf('Opening fleet.txt for reading... SUCCESS', 'system');
    }

    activeFleet = [];
    rawData.split('\n').forEach(line => {
      if (!line.trim() || activeFleet.length >= MAX_VEHICLES) return;

      const parts = line.split(',');
      if (parts.length === 6) {
        const status = parseInt(parts[4], 10);
        const vehicle = {
          id: parseInt(parts[0], 10),
          model: parts[1],
          category: parts[2],
          price_per_day: parseFloat(parts[3]),
          is_rented: status >= 0 && status <= 2 ? status : 0,
          plate_number: parts[5]
        };
        activeFleet.push(vehicle);
        cPrintf(`  Tokenized & Loaded: ID=${vehicle.id}, Model=${vehicle.model}, Status=${getStatusLabel(vehicle.is_rented)}`, 'system');
      }
    });

    if (dbContentTextarea) {
      dbContentTextarea.value = rawData;
    }
    syncTransactionTextarea();
    renderAll();
    cPrintf(`Loaded ${activeFleet.length} vehicle(s) from fleet.txt.`, 'output');
  },

  append_transaction_log: function(kind, vehicle, amount, paymentReference, days = 0) {
    const timestamp = new Date().toISOString();
    const cleanRef = sanitizeCsv(paymentReference || 'N/A');
    const line = `${kind},${timestamp},${vehicle.id},${sanitizeCsv(vehicle.model)},${days},${amount.toFixed(2)},${cleanRef}`;
    const existing = localStorage.getItem('transactions.txt') || '';
    const nextValue = existing ? `${existing}\n${line}` : line;

    localStorage.setItem('transactions.txt', nextValue);
    syncTransactionTextarea();
    cPrintf(`Transaction appended to transactions.txt: ${line}`, 'system');
  }
};

/**
 * -------------------------------------------------------------
 * 2. FLEET MODULE simulation - Member 1
 * -------------------------------------------------------------
 */
const FleetModule = {
  validate_plate: function(plate) {
    if (!plate || plate.length === 0 || plate.length >= 15) {
      return 0;
    }
    return /^[A-Z0-9]+$/i.test(plate) ? 1 : 0;
  },

  add_vehicle: function(id, model, category, price, plate) {
    cPrintf('Call add_vehicle(fleet, &fleet_count)', 'input');

    if (activeFleet.length >= MAX_VEHICLES) {
      cPrintf(`Fleet is full. Cannot add more than ${MAX_VEHICLES} vehicles.`, 'error');
      return false;
    }
    if (Number.isNaN(id) || id <= 0) {
      cPrintf('Invalid ID. Please enter a positive number.', 'error');
      return false;
    }
    if (activeFleet.some(vehicle => vehicle.id === id)) {
      cPrintf('Vehicle ID already exists. Please use a unique ID.', 'error');
      return false;
    }
    if (!model.trim()) {
      cPrintf('Model cannot be empty.', 'error');
      return false;
    }
    if (!["SUV", "Sedan", "Hatchback"].includes(category)) {
      cPrintf('Invalid category. Use exactly SUV, Sedan, or Hatchback.', 'error');
      return false;
    }
    if (Number.isNaN(price) || price <= 0) {
      cPrintf('Invalid price. Please enter a positive amount.', 'error');
      return false;
    }
    if (this.validate_plate(plate) === 0) {
      cPrintf('Invalid plate number. Use 1 to 14 alphanumeric characters.', 'error');
      return false;
    }

    activeFleet.push({
      id,
      model: model.trim(),
      category,
      price_per_day: price,
      is_rented: 0,
      plate_number: plate.trim().toUpperCase()
    });

    cPrintf(`Vehicle added successfully. ID: ${id}, Plate: ${plate}`, 'output');
    persistFleetSilently();
    renderAll();
    return true;
  },

  change_vehicle_status: function(vehicleId, newStatus) {
    cPrintf(`Call change_vehicle_status(fleet, fleet_count, ${vehicleId}, ${newStatus})`, 'input');

    if (![0, 2].includes(newStatus)) {
      cPrintf('Invalid status. Admin override supports only Available or Maintenance.', 'error');
      return false;
    }

    const vehicle = activeFleet.find(item => item.id === vehicleId);
    if (!vehicle) {
      cPrintf(`Vehicle with ID ${vehicleId} was not found.`, 'error');
      return false;
    }
    if (vehicle.is_rented === 1) {
      cPrintf('Vehicle is rented. Process a return before changing its status.', 'error');
      return false;
    }

    vehicle.is_rented = newStatus;
    cPrintf(`Vehicle ${vehicleId} status changed to ${getStatusLabel(newStatus)}.`, 'output');
    persistFleetSilently();
    renderAll();
    return true;
  },

  process_return: function(vehicleId, plannedDays, actualDays) {
    cPrintf(`Call process_return(fleet, fleet_count, ${vehicleId})`, 'input');

    const vehicle = activeFleet.find(item => item.id === vehicleId);
    if (!vehicle) {
      cPrintf(`Vehicle with ID ${vehicleId} was not found.`, 'error');
      return null;
    }
    if (vehicle.is_rented !== 1) {
      cPrintf('Return rejected: vehicle is not currently rented.', 'error');
      return null;
    }
    if (plannedDays <= 0 || actualDays <= 0) {
      cPrintf('Return rejected: planned and actual days must be positive.', 'error');
      return null;
    }

    const lateDays = Math.max(0, actualDays - plannedDays);
    const lateFee = lateDays * LATE_FEE_PER_DAY;
    vehicle.is_rented = 0;

    cPrintf('--- Return Summary ---', 'output');
    cPrintf(`Vehicle ID   : ${vehicle.id}`, 'output');
    cPrintf(`Model        : ${vehicle.model}`, 'output');
    cPrintf(`Late Days    : ${lateDays}`, 'output');
    cPrintf(`Late Fee     : $${lateFee.toFixed(2)}`, 'output');
    cPrintf('New Status   : Available', 'output');

    DatabaseModule.append_transaction_log('RETURN', vehicle, lateFee, 'ADMIN_RETURN', actualDays);
    persistFleetSilently();
    renderAll();

    return { vehicle, plannedDays, actualDays, lateDays, lateFee };
  }
};

/**
 * -------------------------------------------------------------
 * 3. BOOKING MODULE simulation - Member 2
 * -------------------------------------------------------------
 */
const BookingModule = {
  calculate_cost: function(pricePerDay, days, taxRate) {
    const subtotal = pricePerDay * days;
    return subtotal + (subtotal * taxRate);
  },

  book_car: function(vehicleId, days) {
    cPrintf(`Call book_car(fleet, fleet_count, ${vehicleId}, ${days})`, 'input');

    if (days <= 0) {
      cPrintf('Rental days must be greater than zero.', 'error');
      return null;
    }

    const vehicle = activeFleet.find(item => item.id === vehicleId);
    if (!vehicle) {
      cPrintf(`Vehicle with ID ${vehicleId} was not found.`, 'error');
      return null;
    }
    if (vehicle.is_rented === 1) {
      cPrintf('This vehicle is already rented.', 'error');
      return null;
    }
    if (vehicle.is_rented === 2) {
      cPrintf('This vehicle is under maintenance.', 'error');
      return null;
    }

    const subtotal = vehicle.price_per_day * days;
    const tax = subtotal * TAX_RATE;
    const total = this.calculate_cost(vehicle.price_per_day, days, TAX_RATE);

    cPrintf('--- Booking Bill ---', 'output');
    cPrintf(`Vehicle ID     : ${vehicle.id}`, 'output');
    cPrintf(`Model          : ${vehicle.model}`, 'output');
    cPrintf(`Days           : ${days}`, 'output');
    cPrintf(`Tax Rate       : ${(TAX_RATE * 100).toFixed(0)}%`, 'output');
    cPrintf(`Total Cost     : $${total.toFixed(2)}`, 'output');
    cPrintf('Status         : Awaiting Payment', 'output');

    return { vehicle, days, subtotal, tax, total };
  },

  process_payment: function(vehicleId, totalAmount, paymentReference, days) {
    cPrintf(`Call process_payment(fleet, ${vehicleId}, ${totalAmount.toFixed(2)})`, 'input');

    const vehicle = activeFleet.find(item => item.id === vehicleId);
    if (!vehicle || vehicle.is_rented !== 0) {
      cPrintf('Checkout stopped: vehicle is no longer available.', 'error');
      return false;
    }
    if (!paymentReference.trim()) {
      cPrintf('Payment failed: payment reference cannot be empty.', 'error');
      return false;
    }

    cPrintf('Connecting to payment gateway...', 'system');
    cPrintf(`Authorizing $${totalAmount.toFixed(2)}...`, 'system');
    cPrintf('Payment approved.', 'output');

    vehicle.is_rented = 1;
    DatabaseModule.append_transaction_log('SALE', vehicle, totalAmount, paymentReference, days);
    persistFleetSilently();
    renderAll();
    return true;
  }
};

/**
 * -------------------------------------------------------------
 * 4. SEARCH MODULE simulation - Member 3
 * -------------------------------------------------------------
 */
const SearchModule = {
  filter_by_category: function(category) {
    cPrintf(`Call filter_by_category(fleet, fleet_count, "${category}")`, 'input');
    cPrintf(`--- Vehicles in Category: ${category} ---`, 'output');

    let found = 0;
    activeFleet.forEach(vehicle => {
      if (vehicle.category === category) {
        found = 1;
        cPrintf(`${vehicle.id} ${vehicle.model} ${vehicle.category} $${vehicle.price_per_day.toFixed(2)} ${getStatusLabel(vehicle.is_rented)} ${vehicle.plate_number}`, 'output');
      }
    });

    if (!found) {
      cPrintf('No vehicles found in this category.', 'output');
    }
  },

  sort_by_price: function() {
    cPrintf('Call sort_by_price(fleet, fleet_count)', 'input');
    cPrintf('Initiating Bubble Sort algorithm on fleet array...', 'system');

    let comparisons = 0;
    let swaps = 0;
    for (let i = 0; i < activeFleet.length - 1; i++) {
      for (let j = 0; j < activeFleet.length - i - 1; j++) {
        comparisons++;
        if (activeFleet[j].price_per_day > activeFleet[j + 1].price_per_day) {
          const temp = activeFleet[j];
          activeFleet[j] = activeFleet[j + 1];
          activeFleet[j + 1] = temp;
          swaps++;
        }
      }
    }

    cPrintf(`Bubble Sort completed. Comparisons: ${comparisons}, Swaps: ${swaps}`, 'system');
    cPrintf('Fleet sorted by price per day in ascending order.', 'output');
    persistFleetSilently();
    renderAll();
  }
};

/**
 * -------------------------------------------------------------
 * 5. MAIN ROUTER + UI INTEGRATION simulation - Member 5
 * -------------------------------------------------------------
 */
function updateMetrics() {
  metricTotal.textContent = activeFleet.length;
  metricAvailable.textContent = activeFleet.filter(vehicle => vehicle.is_rented === 0).length;
  metricRented.textContent = activeFleet.filter(vehicle => vehicle.is_rented === 1).length;
  metricMaintenance.textContent = activeFleet.filter(vehicle => vehicle.is_rented === 2).length;
}

function renderFleetTable(filteredData = null) {
  if (!fleetTableBody) return;

  const data = filteredData || activeFleet;
  fleetTableBody.innerHTML = '';

  if (data.length === 0) {
    fleetTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--on-surface-variant); padding: var(--space-8);">No vehicles found in simulator memory.</td></tr>`;
    return;
  }

  data.forEach(vehicle => {
    const statusLabel = getStatusLabel(vehicle.is_rented);
    const statusClass = vehicle.is_rented === 0 ? 'available' : vehicle.is_rented === 1 ? 'rented' : 'maintenance';
    const row = document.createElement('tr');

    row.innerHTML = `
      <td class="bold" style="font-family: var(--font-mono); color: var(--primary);">${vehicle.id}</td>
      <td class="bold">${escapeHtml(vehicle.model)}</td>
      <td><span class="table-chip">${escapeHtml(vehicle.category)}</span></td>
      <td class="bold" style="font-family: var(--font-mono);">$${vehicle.price_per_day.toFixed(2)}</td>
      <td><span class="badge ${statusClass}"><span class="badge-dot"></span>${statusLabel}</span></td>
      <td style="font-family: var(--font-mono); font-weight: 600;">${escapeHtml(vehicle.plate_number)}</td>
      <td class="text-right">
        <button class="btn btn-secondary btn-sm btn-action-status" data-id="${vehicle.id}">Toggle 0/2</button>
        <button class="btn btn-primary btn-sm btn-action-return" data-id="${vehicle.id}" ${vehicle.is_rented === 1 ? '' : 'disabled'}>Return</button>
      </td>
    `;

    fleetTableBody.appendChild(row);
  });

  document.querySelectorAll('.btn-action-status').forEach(button => {
    button.addEventListener('click', () => {
      const id = parseInt(button.getAttribute('data-id'), 10);
      const vehicle = activeFleet.find(item => item.id === id);
      if (!vehicle) return;
      const newStatus = vehicle.is_rented === 0 ? 2 : 0;
      FleetModule.change_vehicle_status(id, newStatus);
    });
  });

  document.querySelectorAll('.btn-action-return').forEach(button => {
    button.addEventListener('click', () => {
      byId('return-vehicle-id').value = button.getAttribute('data-id');
      switchToTab('fleet-c');
    });
  });
}

function getVisibleCustomerCars() {
  const category = byId('customer-category-filter')?.value || 'ALL';
  const query = (byId('customer-search-query')?.value || '').toLowerCase().trim();

  return activeFleet.filter(vehicle => {
    if (vehicle.is_rented !== 0) return false;
    if (category !== 'ALL' && vehicle.category !== category) return false;
    if (!query) return true;
    return vehicle.model.toLowerCase().includes(query) ||
           vehicle.plate_number.toLowerCase().includes(query) ||
           vehicle.id.toString().includes(query);
  });
}

function renderAvailableCars() {
  const grid = byId('available-car-grid');
  if (!grid) return;

  const cars = getVisibleCustomerCars();
  if (cars.length === 0) {
    grid.innerHTML = `<div class="empty-state">No available vehicles match this search.</div>`;
    return;
  }

  grid.innerHTML = cars.map(vehicle => `
    <article class="car-card">
      <div class="car-card-top">
        <span class="table-chip">${escapeHtml(vehicle.category)}</span>
        <span class="badge available"><span class="badge-dot"></span>Available</span>
      </div>
      <h3>${escapeHtml(vehicle.model)}</h3>
      <p>${escapeHtml(vehicle.plate_number)}</p>
      <div class="car-price">$${vehicle.price_per_day.toFixed(2)} <span>/ day</span></div>
      <button class="btn btn-primary btn-rent-now" data-id="${vehicle.id}" type="button">Rent Now</button>
    </article>
  `).join('');

  document.querySelectorAll('.btn-rent-now').forEach(button => {
    button.addEventListener('click', () => {
      openCheckoutModal(parseInt(button.getAttribute('data-id'), 10));
    });
  });
}

function renderAll() {
  updateMetrics();
  renderFleetTable();
  renderAvailableCars();
  syncTransactionTextarea();
}

function switchToTab(tabId) {
  document.querySelectorAll('.content-section').forEach(section => {
    section.classList.remove('active');
  });
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
  });

  const section = byId(tabId);
  if (section) {
    section.classList.add('active');
  }

  const menuItem = document.querySelector(`.menu-item[data-tab="${tabId}"]`);
  if (menuItem) {
    menuItem.classList.add('active');
  }

  cPrintf(`Active Workspace Panel: ${tabId.replace('-', ' ').toUpperCase()}`, 'system');
}

function applyRole(role, username) {
  currentRole = role;
  byId('login-screen').classList.add('hidden');
  byId('app-shell').classList.remove('hidden');
  document.body.dataset.role = role;
  byId('active-user-badge').textContent = `${role.toUpperCase()}: ${username}`;
  byId('role-status').lastChild.textContent = role === 'admin' ? ' Role: Admin Dashboard' : ' Role: Customer Portal';

  document.querySelectorAll('.menu-item').forEach(item => {
    const itemRole = item.getAttribute('data-role');
    item.classList.toggle('hidden', itemRole !== role);
  });

  switchToTab(role === 'admin' ? 'dashboard' : 'customer-portal');
  renderAll();
  cPrintf(`${role === 'admin' ? 'Admin' : 'Customer'} login successful for ${username}.`, 'output');
}

function authenticate(users, username, password) {
  return users.some(user => user.username === username && user.password === password);
}

function setLoginRole(role) {
  byId('login-role').value = role;
  byId('btn-customer-login').classList.toggle('active', role === 'customer');
  byId('btn-admin-login').classList.toggle('active', role === 'admin');
  byId('login-username').value = role === 'admin' ? 'admin' : 'customer';
  byId('login-password').value = role === 'admin' ? 'admin123' : 'customer123';
}

function openCheckoutModal(vehicleId) {
  selectedCheckoutVehicle = activeFleet.find(vehicle => vehicle.id === vehicleId);
  if (!selectedCheckoutVehicle || selectedCheckoutVehicle.is_rented !== 0) {
    alert('This vehicle is no longer available.');
    renderAvailableCars();
    return;
  }

  byId('checkout-days').value = 1;
  byId('checkout-payment-ref').value = '';
  byId('checkout-vehicle-summary').innerHTML = `
    <strong>${escapeHtml(selectedCheckoutVehicle.model)}</strong>
    <span>${escapeHtml(selectedCheckoutVehicle.category)} | ${escapeHtml(selectedCheckoutVehicle.plate_number)}</span>
  `;
  updateCheckoutPreview();
  byId('checkout-modal').classList.remove('hidden');
}

function closeCheckoutModal() {
  byId('checkout-modal').classList.add('hidden');
  selectedCheckoutVehicle = null;
}

function updateCheckoutPreview() {
  if (!selectedCheckoutVehicle) return;

  const days = Math.max(1, parseInt(byId('checkout-days').value, 10) || 1);
  const subtotal = selectedCheckoutVehicle.price_per_day * days;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  byId('checkout-bill-preview').innerHTML = `
    <div class="receipt-title">BILL PREVIEW</div>
    <div class="receipt-row"><span>Days:</span><span>${days}</span></div>
    <div class="receipt-row"><span>Price/Day:</span><span>$${selectedCheckoutVehicle.price_per_day.toFixed(2)}</span></div>
    <div class="receipt-row"><span>Subtotal:</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="receipt-row"><span>Tax (18%):</span><span>$${tax.toFixed(2)}</span></div>
    <div class="receipt-divider"></div>
    <div class="receipt-row receipt-total"><span>Total:</span><span>$${total.toFixed(2)}</span></div>
  `;
}

function applyAdminSearchFilters() {
  const category = byId('filter-category')?.value || 'ALL';
  const query = (byId('search-query')?.value || '').toLowerCase().trim();

  let filtered = activeFleet;
  if (category !== 'ALL') {
    filtered = filtered.filter(vehicle => vehicle.category === category);
    SearchModule.filter_by_category(category);
  }
  if (query) {
    filtered = filtered.filter(vehicle =>
      vehicle.model.toLowerCase().includes(query) ||
      vehicle.plate_number.toLowerCase().includes(query) ||
      vehicle.id.toString().includes(query)
    );
  }

  renderFleetTable(filtered);
}

document.addEventListener('DOMContentLoaded', () => {
  DatabaseModule.load_from_file();
  setLoginRole('customer');

  byId('btn-customer-login').addEventListener('click', () => setLoginRole('customer'));
  byId('btn-admin-login').addEventListener('click', () => setLoginRole('admin'));

  byId('login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const role = byId('login-role').value;
    const username = byId('login-username').value.trim();
    const password = byId('login-password').value;
    const users = role === 'admin' ? ADMIN_USERS : CUSTOMER_USERS;

    if (authenticate(users, username, password)) {
      applyRole(role, username);
    } else {
      alert('Invalid credentials for the selected role.');
    }
  });

  byId('btn-logout').addEventListener('click', () => {
    DatabaseModule.save_to_file();
    currentRole = null;
    byId('app-shell').classList.add('hidden');
    byId('login-screen').classList.remove('hidden');
  });

  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', () => {
      if (!item.classList.contains('hidden')) {
        switchToTab(item.getAttribute('data-tab'));
      }
    });
  });

  byId('add-vehicle-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const success = FleetModule.add_vehicle(
      parseInt(byId('add-id').value, 10),
      byId('add-model').value,
      byId('add-category').value,
      parseFloat(byId('add-price').value),
      byId('add-plate').value
    );
    if (success) {
      event.target.reset();
      switchToTab('dashboard');
    }
  });

  byId('status-override-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const success = FleetModule.change_vehicle_status(
      parseInt(byId('status-vehicle-id').value, 10),
      parseInt(byId('status-new-value').value, 10)
    );
    if (success) {
      event.target.reset();
    }
  });

  byId('return-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const summary = FleetModule.process_return(
      parseInt(byId('return-vehicle-id').value, 10),
      parseInt(byId('return-planned-days').value, 10),
      parseInt(byId('return-actual-days').value, 10)
    );

    if (summary) {
      byId('return-summary-display').innerHTML = `
        <div class="receipt-wrapper">
          <div class="receipt-title">RETURN SUMMARY</div>
          <div class="receipt-row"><span>Vehicle:</span><span>${escapeHtml(summary.vehicle.model)}</span></div>
          <div class="receipt-row"><span>Late Days:</span><span>${summary.lateDays}</span></div>
          <div class="receipt-row receipt-total"><span>Late Fee:</span><span>$${summary.lateFee.toFixed(2)}</span></div>
        </div>
      `;
      event.target.reset();
    }
  });

  byId('filter-category').addEventListener('change', applyAdminSearchFilters);
  byId('search-query').addEventListener('input', applyAdminSearchFilters);
  byId('btn-sort-price').addEventListener('click', () => SearchModule.sort_by_price());

  byId('customer-category-filter').addEventListener('change', renderAvailableCars);
  byId('customer-search-query').addEventListener('input', renderAvailableCars);

  byId('btn-save-db').addEventListener('click', () => {
    DatabaseModule.save_to_file();
    alert("Saved active fleet data to the simulated fleet.txt file.");
  });

  byId('btn-load-db').addEventListener('click', () => {
    DatabaseModule.load_from_file();
    alert("Reloaded fleet data from the simulated fleet.txt file.");
  });

  byId('btn-clear-console').addEventListener('click', clearTerminal);
  byId('btn-close-checkout').addEventListener('click', closeCheckoutModal);
  byId('checkout-days').addEventListener('input', updateCheckoutPreview);

  byId('checkout-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!selectedCheckoutVehicle) return;

    const days = Math.max(1, parseInt(byId('checkout-days').value, 10) || 1);
    const paymentReference = byId('checkout-payment-ref').value;
    const receipt = BookingModule.book_car(selectedCheckoutVehicle.id, days);

    if (receipt && BookingModule.process_payment(selectedCheckoutVehicle.id, receipt.total, paymentReference, days)) {
      closeCheckoutModal();
      alert('Payment approved. Vehicle rented successfully.');
    }
  });
});
