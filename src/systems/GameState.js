
export class UI {
  constructor() {
    this.el = id => document.getElementById(id);
    this.chaseTimer = null;
    this.toastTimer = null;
  }

  // Show and hide interface elements
  show(id) {
    this.el(id)?.classList.remove('hidden');
  }

  hide(id) {
    this.el(id)?.classList.add('hidden');
  }

  // Start the game HUD
  showHUD(role, state) {
    [
      'menu-screen',
      'role-screen',
      'help-screen',
      'pause-screen'
    ].forEach(id => this.hide(id));

    this.show('hud');

    const roleLabel = this.el('role-label');

    if (roleLabel) {
      roleLabel.textContent =
        role === 'vendor' ? 'VENDOR SHIFT' : 'MARKET OFFICER';
    }

    this.setChaseAlert('hide');
    this.updateStats(state);
  }

  // Update all available HUD statistics
  updateStats(state) {
    if (!state) return;

    this.updateMoney(state.money);
    this.updateSales(state.sales);
    this.updateDay(state.day);
    this.updateClock(state.time);
    this.updateObjective(state.objective);
    this.updateFine(state.fines?.outstanding);
    this.updateInventory(state.inventory);
  }

  updateMoney(value) {
    const element = this.el('money-value');

    if (element) {
      element.textContent =
        `₹ ${Math.floor(value || 0).toLocaleString('en-IN')}`;
    }
  }

  updateSales(value) {
    const element = this.el('sales-value');

    if (element) {
      element.textContent = String(value || 0);
    }
  }

  updateDay(value) {
    const element = this.el('day-value');

    if (element) {
      element.textContent = `DAY ${value || 1}`;
    }
  }

  updateFine(value) {
    const element = this.el('fine-value');

    if (element) {
      element.textContent =
        `₹ ${Math.floor(value || 0).toLocaleString('en-IN')}`;
    }
  }

  updateInventory(inventory) {
    if (!inventory) return;

    const elements = {
      tshirt: 'tshirt-stock',
      jeans: 'jeans-stock',
      hoodie: 'hoodie-stock'
    };

    Object.entries(elements).forEach(([item, id]) => {
      const element = this.el(id);

      if (element) {
        element.textContent = String(inventory[item] || 0);
      }
    });
  }

  updateObjective(value) {
    const element = this.el('objective-text');

    if (element) {
      element.textContent = value || 'Explore the market';
    }
  }

  // Market clock
  updateClock(minutes) {
    const element = this.el('clock-value');

    if (!element) return;

    const totalMinutes = Math.max(0, Math.floor(minutes || 0));
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    element.textContent =
      `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }

  // Pause screen
  showPause(value) {
    value ? this.show('pause-screen') : this.hide('pause-screen');
  }

  // Contextual interaction hint
  showInteraction(value) {
    this.el('interaction-hint')
      ?.classList.toggle('hidden', !value);
  }

  // Notification messages
  toast(message) {
    const element = this.el('toast');

    if (!element) return;

    element.textContent = message;
    element.classList.remove('hidden');

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(() => {
      element.classList.add('hidden');
    }, 2400);
  }

  // Police chase notifications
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
}
