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
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._entries = [];
    for (let i = 0; i < count; i++) {
      let entry = FurnitureLabelEntryParser.parse(wrapper);
      if (entry == null) return false;
      this._entries.push(entry);
    }
    return true;
  }
  get entries() {
    return this._entries;
  }
};
