var FurnitureAliasesMessageParser = class {
  static {
    __name(this, "FurnitureAliasesMessageParser");
  }
  _aliases = new HabboMap();
  get aliasCount() {
    return this._aliases.length;
  }
  getName(e) {
    return e < 0 || e >= this.aliasCount ? null : this._aliases.getKey(e);
  }
  getAlias(e) {
    return e < 0 || e >= this.aliasCount ? null : this._aliases.getWithIndex(e);
  }
  flush() {
    this._aliases.reset();
    return true;
  }
  parse(wrapper) {
    this._aliases.reset();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readString();
      let s = wrapper.readString();
      this._aliases.remove(a);
      this._aliases.add(a, s);
    }
    return true;
  }
};
