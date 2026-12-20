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
    let addedCount = wrapper.readInteger();
    if (addedCount < 0) return false;
    this._addedOrUpdated = [];
    this._removedIds = [];
    for (let i = 0; i < addedCount; i++) {
      let entry = FurnitureLabelEntryParser.parse(wrapper);
      if (entry == null) return false;
      this._addedOrUpdated.push(entry);
    }
    let removedCount = wrapper.readInteger();
    if (removedCount < 0) return false;
    for (let i = 0; i < removedCount; i++) this._removedIds.push(wrapper.readInteger());
    return true;
  }
  get addedOrUpdated() {
    return this._addedOrUpdated;
  }
  get removedIds() {
    return this._removedIds;
  }
};
