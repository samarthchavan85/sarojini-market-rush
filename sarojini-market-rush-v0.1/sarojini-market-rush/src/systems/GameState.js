const SAVE_KEY = 'smr-save-v1';
export class GameState {
  constructor() {
    this.role = 'vendor'; this.money = 500; this.day = 1; this.time = 9 * 60;
    this.inventory = { tshirt: 8, jeans: 5, hoodie: 3 };
    this.sales = 0; this.objective = 'Explore the market and find your stall';
    this.settings = { quality: 'low', master: 0.8, sensitivity: 1 };
  }
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && data.version === 1 && typeof data.money === 'number') {
        this.money = Math.max(0, data.money); this.day = Math.max(1, data.day || 1);
        this.inventory = { ...this.inventory, ...(data.inventory || {}) };
        this.sales = data.sales || 0; this.settings = { ...this.settings, ...(data.settings || {}) };
      }
    } catch (error) { console.warn('Save could not be loaded; starting fresh.', error); }
  }
  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, money: this.money, day: this.day, inventory: this.inventory, sales: this.sales, settings: this.settings })); }
    catch (error) { console.warn('Progress could not be saved.', error); }
  }
  sell(product = 'tshirt') {
    if ((this.inventory[product] || 0) <= 0) return false;
    const prices = { tshirt: 120, jeans: 260, hoodie: 340 };
    this.inventory[product]--; this.money += prices[product] || 100; this.sales++;
    this.objective = `Great sale! ${this.sales} items sold today`;
    this.save(); return true;
  }
}
