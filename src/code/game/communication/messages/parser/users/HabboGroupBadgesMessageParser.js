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
  parse(e) {
    let t = e.readInteger();
    this._badges = new HabboMap();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      this._badges.add(a, s);
    }
    return true;
  }
  get badges() {
    return this._badges?.clone() ?? new HabboMap();
  }
};
