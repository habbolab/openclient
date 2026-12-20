var FurnitureAliasesMessageParser = class {
  static {
    __name(this, "FurnitureAliasesMessageParser");
  }
  _aliases = new HabboMap();
  get aliasCount() {
    return this._aliases.length;
  }
  getName(index) {
    return index < 0 || index >= this.aliasCount ? null : this._aliases.getKey(index);
  }
  getAlias(index) {
    return index < 0 || index >= this.aliasCount ? null : this._aliases.getWithIndex(index);
  }
  flush() {
    this._aliases.reset();
    return true;
  }
  parse(wrapper) {
    this._aliases.reset();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let name = wrapper.readString();
      let alias = wrapper.readString();
      this._aliases.remove(name);
      this._aliases.add(name, alias);
    }
    return true;
  }
};
