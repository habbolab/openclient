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
  parse(e) {
    this.userId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      let o = e.readInteger();
      let d = e.readInteger();
      this.selectedBadges.push(new SelectedBadgeData(a, s, o, d));
    }
    return true;
  }
  get badges() {
    return this.selectedBadges.map((e) => e.badgeCode);
  }
};
