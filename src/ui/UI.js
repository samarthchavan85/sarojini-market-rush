
export class UI {
  constructor() {
    this.el = id => document.getElementById(id);
    this.chaseTimer = null;
  }

  show(id) {
    this.el(id).classList.remove('hidden');
  }

  hide(id) {
    this.el(id).classList.add('hidden');
  }

  showHUD(role, state) {
    ['menu-screen', 'role-screen', 'help-screen', 'pause-screen']
      .forEach(id => this.hide(id));

    this.show('hud');

    this.el('role-label').textContent =
      role === 'vendor' ? 'VENDOR SHIFT' : 'POLICE OFFICER';

    this.setChaseAlert('hide');
    this.updateMoney(state.money);
    this.updateObjective(state.objective);
  }

  showPause(value) {
    value ? this.show('pause-screen') : this.hide('pause-screen');
  }

  showInteraction(value) {
    this.el('interaction-hint').classList.toggle('hidden', !value);
  }

  toast(message) {
    const el = this.el('toast');
    el.textContent = message;
    el.classList.remove('hidden');

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(
      () => el.classList.add('hidden'),
      2400
    );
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
    this.el('money-value').textContent =
      `₹ ${Math.floor(value).toLocaleString('en-IN')}`;
  }

  updateObjective(value) {
    this.el('objective-text').textContent = value;
  }

  updateClock(minutes) {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);

    this.el('clock-value').textContent =
      `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }
}
