var SelectedBadgeData = class {
  static {
    __name(this, "SelectedBadgeData");
  }
  constructor(e, t, r, a) {
    this.badgeIndex = e;
    this.badgeCode = t;
    this.ownerCount = r;
    this.badgeRarityId = a;
  }
  get slotIndex() {
    return this.badgeIndex - 1;
  }
};
