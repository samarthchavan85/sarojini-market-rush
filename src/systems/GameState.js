
const SAVE_KEY = 'smr-save-v1';

export class GameState {
  constructor() {
    this.role = 'vendor';
    this.money = 500;
    this.day = 1;
    this.time = 9 * 60;

    this.inventory = {
      tshirt: 8,
      jeans: 5,
      hoodie: 3
    };

    this.sales = 0;
    this.objective = 'Explore the market and find your stall';

    this.stall = {
      isOpen: false,
      isLicensed: false
    };

    // Fines received by the player in Vendor Mode.
    this.fines = {
      fineAmount: 200,
      outstanding: 0,
      totalPaid: 0
    };

    // Separate records for the Police Officer role.
    this.policeStats = {
      inspections: 0,
      licensedChecks: 0,
      vendorsFined: 0,
      finesIssued: 0
    };

    this.settings = {
      quality: 'low',
      master: 0.8,
      sensitivity: 1
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;

      const data = JSON.parse(raw);

      if (data && data.version === 1 && typeof data.money === 'number') {
        this.money = Math.max(0, data.money);
        this.day = Math.max(1, data.day || 1);

        this.inventory = {
          ...this.inventory,
          ...(data.inventory || {})
        };

        this.sales = data.sales || 0;

        this.settings = {
          ...this.settings,
          ...(data.settings || {})
        };

        this.stall = {
          ...this.stall,
          ...(data.stall || {})
        };

        this.fines = {
          ...this.fines,
          ...(data.fines || {})
        };

        this.policeStats = {
          ...this.policeStats,
          ...(data.policeStats || {})
        };
      }
    } catch (error) {
      console.warn('Save could not be loaded; starting fresh.', error);
    }
  }

  save() {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          version: 1,
          money: this.money,
          day: this.day,
          inventory: this.inventory,
          sales: this.sales,
          settings: this.settings,
          stall: this.stall,
          fines: this.fines,
          policeStats: this.policeStats
        })
      );
    } catch (error) {
      console.warn('Progress could not be saved.', error);
    }
  }

  openStall(licensed = false) {
    if (this.stall.isOpen) return false;

    this.stall.isOpen = true;
    this.stall.isLicensed = licensed;

    this.objective = licensed
      ? 'Run your licensed market stall'
      : 'Sell goods from your unlicensed street stall';

    this.save();
    return true;
  }

  closeStall() {
    if (!this.stall.isOpen) return false;

    this.stall.isOpen = false;
    this.objective = 'Your stall is closed';

    this.save();
    return true;
  }

  // Vendor Mode: fine charged to the player.
  issueFine() {
    if (!this.stall.isOpen || this.stall.isLicensed) {
      return false;
    }

    this.stall.isOpen = false;

    const amount = this.fines.fineAmount;
    const paid = Math.min(this.money, amount);

    this.money -= paid;
    this.fines.totalPaid += paid;
    this.fines.outstanding += amount - paid;

    this.objective = this.fines.outstanding > 0
      ? `Police inspection: ₹${this.fines.outstanding} fine remains unpaid`
      : `Police inspection: ₹${amount} fine paid`;

    this.save();
    return true;
  }

  // Police Mode: record an inspection without changing player money.
  recordPoliceInspection(licensed, fineAmount = 200) {
    this.policeStats.inspections++;

    if (licensed) {
      this.policeStats.licensedChecks++;
      this.objective = 'Inspection complete: valid licence verified';
    } else {
      this.policeStats.vendorsFined++;
      this.policeStats.finesIssued += fineAmount;
      this.objective = `Unlicensed vendor fined ₹${fineAmount}`;
    }

    this.save();
    return true;
  }

  payOutstandingFine() {
    if (this.fines.outstanding <= 0) return false;
    if (this.money < this.fines.outstanding) return false;

    this.money -= this.fines.outstanding;
    this.fines.totalPaid += this.fines.outstanding;
    this.fines.outstanding = 0;

    this.objective = 'Outstanding fine paid';
    this.save();

    return true;
  }

  sell(product = 'tshirt') {
    if (!this.stall.isOpen) return false;
    if ((this.inventory[product] || 0) <= 0) return false;

    const prices = {
      tshirt: 120,
      jeans: 260,
      hoodie: 340
    };

    this.inventory[product]--;
    this.money += prices[product] || 100;
    this.sales++;

    this.objective = `Great sale! ${this.sales} items sold today`;

    this.save();
    return true;
  }
}
