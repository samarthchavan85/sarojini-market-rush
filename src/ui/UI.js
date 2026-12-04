
export class UI {
  constructor() {
    this.el = id => document.getElementById(id);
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
