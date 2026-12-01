var PerkAllowancesMessageParser = class {
  static {
    __name(this, "PerkAllowancesMessageParser");
  }
  _perks = null;
  flush() {
    this._perks = null;
    return true;
  }
  parse(e) {
    this._perks = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = new Perk();
      a.code = e.readString();
      a.errorMessage = e.readString();
      a.isAllowed = e.readBoolean();
      this._perks.push(a);
    }
    return true;
  }
  getPerks() {
    return this._perks ?? [];
  }
  isPerkAllowed(e) {
    let t = this.getPerk(e);
    return t != null && t.isAllowed;
  }
  getPerk(e) {
    for (let t of this._perks ?? []) if (t.code === e) return t;
    return null;
  }
};
