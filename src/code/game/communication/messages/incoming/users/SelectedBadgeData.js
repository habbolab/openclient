var SelectedBadgeData = class {
  static {
    __name(this, "SelectedBadgeData");
  }
  constructor(badgeIndex, badgeCode, ownerCount, badgeRarityId) {
    this.badgeIndex = badgeIndex;
    this.badgeCode = badgeCode;
    this.ownerCount = ownerCount;
    this.badgeRarityId = badgeRarityId;
  }
  get slotIndex() {
    return this.badgeIndex - 1;
  }
};
