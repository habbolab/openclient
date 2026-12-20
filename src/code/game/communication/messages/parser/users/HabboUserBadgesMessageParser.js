var HabboUserBadgesMessageParser = class {
  static {
    __name(this, "HabboUserBadgesMessageParser");
  }
  userId = -1;
  selectedBadges = [];
  flush() {
    this.userId = -1;
    this.selectedBadges = [];
    return true;
  }
  parse(wrapper) {
    this.userId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let badgeIndex = wrapper.readInteger();
      let badgeCode = wrapper.readString();
      let ownerCount = wrapper.readInteger();
      let badgeRarityId = wrapper.readInteger();
      this.selectedBadges.push(new SelectedBadgeData(badgeIndex, badgeCode, ownerCount, badgeRarityId));
    }
    return true;
  }
  get badges() {
    return this.selectedBadges.map((badge) => badge.badgeCode);
  }
};
