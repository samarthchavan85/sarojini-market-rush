
export class UI {
  constructor() {
    this.el = id => document.getElementById(id);
    this.chaseTimer = null;
    this.toastTimer = null;
    this.currentRole = 'vendor';

    this.officerPanel = null;
    this.officerValues = {};
  }

  show(id) {
    const element = this.el(id);
    if (element) element.classList.remove('hidden');
  }

  hide(id) {
    const element = this.el(id);
    if (element) element.classList.add('hidden');
  }

  setElementVisible(element, visible) {
    if (element) {
      element.style.display = visible ? '' : 'none';
    }
  }

  createOfficerPanel() {
    if (this.officerPanel) return;

    const hudLeft = document.querySelector('.hud-left');

    if (!hudLeft) {
      console.warn('Officer HUD container .hud-left was not found.');
      return;
    }

    const panel = document.createElement('section');
    panel.id = 'officer-panel';
    panel.className = 'inventory-panel officer-panel';

    const heading = document.createElement('div');
    heading.className = 'panel-heading';
    heading.textContent = 'POLICE DUTY';

    const stats = [
      ['inspections', 'Inspections'],
      ['licensed', 'Licensed vendors'],
      ['fined', 'Unlicensed vendors fined'],
      ['amount', 'Total fines issued']
    ];

    panel.appendChild(heading);

    stats.forEach(([key, labelText]) => {
      const item = document.createElement('div');
      item.className = 'inventory-item';

      const label = document.createElement('span');
      label.textContent = labelText;

      const value = document.createElement('strong');
      value.textContent = key === 'amount' ? '₹0' : '0';

      item.append(label, value);
      panel.appendChild(item);

      this.officerValues[key] = value;
    });

    hudLeft.appendChild(panel);
    this.officerPanel = panel;
  }

  setRoleLayout(role) {
    this.currentRole = role;

    const isVendor = role === 'vendor';
    const isOfficer = role === 'officer';

    const salesValue = this.el('sales-value');
    const salesCard = salesValue
      ? salesValue.closest('.stat-card') || salesValue.parentElement
      : null;

    const inventoryPanel = document.querySelector(
      '.inventory-panel:not(.officer-panel)'
    );

    const finePanel = document.querySelector('.fine-panel');

    this.setElementVisible(salesCard, isVendor);
    this.setElementVisible(inventoryPanel, isVendor);
    this.setElementVisible(finePanel, isVendor);

    this.createOfficerPanel();
    this.setElementVisible(this.officerPanel, isOfficer);

    const roleLabel = this.el('role-label');

    if (roleLabel) {
      roleLabel.textContent = isVendor
        ? 'VENDOR SHIFT'
        : 'POLICE OFFICER';
    }

    if (isOfficer) {
      this.updatePoliceStats({});
    }
  }

  showHUD(role, state) {
    [
      'menu-screen',
      'role-screen',
      'help-screen',
      'pause-screen'
    ].forEach(id => this.hide(id));

    this.show('hud');
    this.setRoleLayout(role);
    this.setChaseAlert('hide');

    this.updateMoney(state.money);
    this.updateObjective(state.objective);

    if (role === 'vendor') {
      this.updateStats(state);
    } else {
      this.updatePoliceStats(state.policeStats);
    }
  }

  updateStats(state) {
    if (!state) return;

    this.updateMoney(state.money);
    this.updateSales(state.sales);
    this.updateDay(state.day);
    this.updateClock(state.time);
    this.updateFine(state.fines?.outstanding ?? 0);
    this.updateInventory(state.inventory);
    this.updateObjective(state.objective);
  }

  updatePoliceStats(stats = {}) {
    if (!this.officerPanel) {
      this.createOfficerPanel();
    }

    const values = {
      inspections: stats.inspections ?? 0,
      licensed: stats.licensedChecks ?? 0,
      fined: stats.vendorsFined ?? 0,
      amount: `₹${Math.floor(stats.finesIssued ?? 0).toLocaleString('en-IN')}`
    };

    Object.entries(values).forEach(([key, value]) => {
      const element = this.officerValues[key];

      if (element) {
        element.textContent = String(value);
      }
    });
  }

  // Kept for compatibility with existing Game.js calls.
  updateOfficerStats(caught = 0) {
    this.updatePoliceStats({
      vendorsFined: caught
    });
  }

  showPause(value) {
    value ? this.show('pause-screen') : this.hide('pause-screen');
  }

  showInteraction(value) {
    const hint = this.el('interaction-hint');

    if (hint) {
      hint.classList.toggle('hidden', !value);
    }
  }

  toast(message) {
    const el = this.el('toast');
    if (!el) return;

    el.textContent = message;
    el.classList.remove('hidden');

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 2400);
  }

  setChaseAlert(status, message = '') {
    const alert = this.el('chase-alert');
    const text = this.el('chase-alert-text');

    if (!alert || !text) return;

    clearTimeout(this.chaseTimer);

    if (status === 'hide') {
      alert.classList.add('hidden');
      alert.classList.remove('escaped', 'caught');
      return;
    }

    if (status === 'active') {
      text.textContent = message || 'POLICE CHASE ACTIVE';
      alert.classList.remove('hidden', 'escaped', 'caught');
      return;
    }

    if (status === 'escaped') {
      text.textContent = message || 'YOU ESCAPED!';
      alert.classList.remove('hidden', 'caught');
      alert.classList.add('escaped');
    } else if (status === 'caught') {
      text.textContent = message || 'CAUGHT!';
      alert.classList.remove('hidden', 'escaped');
      alert.classList.add('caught');
    }

    this.chaseTimer = setTimeout(() => {
      alert.classList.add('hidden');
    }, 2500);
  }

  updateMoney(value) {
    const element = this.el('money-value');
    if (!element) return;

    element.textContent =
      `₹ ${Math.floor(value ?? 0).toLocaleString('en-IN')}`;
  }

  updateSales(value) {
    const element = this.el('sales-value');
    if (element) element.textContent = String(value ?? 0);
  }

  updateDay(value) {
    const element = this.el('day-value');
    if (element) element.textContent = `DAY ${value ?? 1}`;
  }

  updateFine(value) {
    const element = this.el('fine-value');
    if (!element) return;

    element.textContent =
      `₹ ${Math.floor(value ?? 0).toLocaleString('en-IN')}`;
  }

  updateInventory(inventory = {}) {
    const tshirts = this.el('tshirt-stock');
    const jeans = this.el('jeans-stock');
    const hoodies = this.el('hoodie-stock');

    if (tshirts) tshirts.textContent = inventory.tshirt ?? 0;
    if (jeans) jeans.textContent = inventory.jeans ?? 0;
    if (hoodies) hoodies.textContent = inventory.hoodie ?? 0;
  }

  updateObjective(value) {
    const element = this.el('objective-text');
    if (element) element.textContent = value ?? '';
  }

  updateClock(minutes) {
    const element = this.el('clock-value');
    if (!element) return;

    const totalMinutes = minutes ?? 0;
    const h = Math.floor(totalMinutes / 60);
    const m = Math.floor(totalMinutes % 60);

    element.textContent =
      `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }
}
