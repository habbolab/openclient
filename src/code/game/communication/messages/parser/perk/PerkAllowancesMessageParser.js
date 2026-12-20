var PerkAllowancesMessageParser = class {
  static {
    __name(this, "PerkAllowancesMessageParser");
  }
  _perks = null;
  flush() {
    this._perks = null;
    return true;
  }
  parse(wrapper) {
    this._perks = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let perk = new Perk();
      perk.code = wrapper.readString();
      perk.errorMessage = wrapper.readString();
      perk.isAllowed = wrapper.readBoolean();
      this._perks.push(perk);
    }
    return true;
  }
  getPerks() {
    return this._perks ?? [];
  }
  isPerkAllowed(code) {
    let perk = this.getPerk(code);
    return perk != null && perk.isAllowed;
  }
  getPerk(code) {
    for (let perk of this._perks ?? []) if (perk.code === code) return perk;
    return null;
  }
};
