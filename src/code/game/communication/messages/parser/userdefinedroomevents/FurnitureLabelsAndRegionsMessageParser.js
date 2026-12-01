var FurnitureLabelsAndRegionsMessageParser = class {
  static {
    __name(this, "FurnitureLabelsAndRegionsMessageParser");
  }
  _entries = null;
  flush() {
    this._entries = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    this._entries = [];
    for (let r = 0; r < t; r++) {
      let a = FurnitureLabelEntryParser.parse(e);
      if (a == null) return false;
      this._entries.push(a);
    }
    return true;
  }
  get entries() {
    return this._entries;
  }
};
