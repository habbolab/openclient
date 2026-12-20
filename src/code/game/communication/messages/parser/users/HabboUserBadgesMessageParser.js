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
      let a = wrapper.readInteger();
      let s = wrapper.readString();
      let o = wrapper.readInteger();
      let d = wrapper.readInteger();
      this.selectedBadges.push(new SelectedBadgeData(a, s, o, d));
    }
    return true;
  }
  get badges() {
    return this.selectedBadges.map((e) => e.badgeCode);
  }
};
