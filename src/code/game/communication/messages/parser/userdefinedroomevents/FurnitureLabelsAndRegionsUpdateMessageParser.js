var FurnitureLabelsAndRegionsUpdateMessageParser = class {
  static {
    __name(this, "FurnitureLabelsAndRegionsUpdateMessageParser");
  }
  _addedOrUpdated = null;
  _removedIds = null;
  flush() {
    this._addedOrUpdated = [];
    this._removedIds = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    this._addedOrUpdated = [];
    this._removedIds = [];
    for (let a = 0; a < t; a++) {
      let s = FurnitureLabelEntryParser.parse(e);
      if (s == null) return false;
      this._addedOrUpdated.push(s);
    }
    let r = e.readInteger();
    if (r < 0) return false;
    for (let a = 0; a < r; a++) this._removedIds.push(e.readInteger());
    return true;
  }
  get addedOrUpdated() {
    return this._addedOrUpdated;
  }
  get removedIds() {
    return this._removedIds;
  }
};
