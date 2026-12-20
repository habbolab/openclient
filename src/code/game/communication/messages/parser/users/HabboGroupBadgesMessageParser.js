var HabboGroupBadgesMessageParser = class {
  static {
    __name(this, "HabboGroupBadgesMessageParser");
  }
  _badges = null;
  flush() {
    if (this._badges) {
      this._badges.dispose();
      this._badges = null;
    }
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._badges = new HabboMap();
    for (let i = 0; i < count; i++) {
      let groupId = wrapper.readInteger();
      let badgeCode = wrapper.readString();
      this._badges.add(groupId, badgeCode);
    }
    return true;
  }
  get badges() {
    return this._badges?.clone() ?? new HabboMap();
  }
};
