var FurnitureLabelsAndRegionsMessageParser = class {
  static {
    __name(this, "FurnitureLabelsAndRegionsMessageParser");
  }
  _entries = null;
  flush() {
    this._entries = [];
    return true;
  }
  parse(wrapper) {
    let t = wrapper.readInteger();
    if (t < 0) return false;
    this._entries = [];
    for (let i = 0; i < t; i++) {
      let a = FurnitureLabelEntryParser.parse(wrapper);
      if (a == null) return false;
      this._entries.push(a);
    }
    return true;
  }
  get entries() {
    return this._entries;
  }
};
