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
  parse(wrapper) {
    let t = wrapper.readInteger();
    if (t < 0) return false;
    this._addedOrUpdated = [];
    this._removedIds = [];
    for (let i = 0; i < t; i++) {
      let s = FurnitureLabelEntryParser.parse(wrapper);
      if (s == null) return false;
      this._addedOrUpdated.push(s);
    }
    let r = wrapper.readInteger();
    if (r < 0) return false;
    for (let i = 0; i < r; i++) this._removedIds.push(wrapper.readInteger());
    return true;
  }
  get addedOrUpdated() {
    return this._addedOrUpdated;
  }
  get removedIds() {
    return this._removedIds;
  }
};
