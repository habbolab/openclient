var ChestItemType = class ChestItemType {
  static {
    __name(this, "ChestItemType");
  }
  _isWallItem;
  _typeId;
  _legacyPosterId;
  constructor(isWallItem, typeId, legacyPosterId) {
    this._isWallItem = isWallItem;
    this._typeId = typeId;
    this._legacyPosterId = legacyPosterId;
  }
  static readFromMessage(wrapper) {
    let t = wrapper.readBoolean();
    let r = wrapper.readInteger();
    let a = wrapper.readString();
    return new ChestItemType(t, r, a === "" ? null : a);
  }
  get isWallItem() {
    return this._isWallItem;
  }
  get typeId() {
    return this._typeId;
  }
  get legacyPosterId() {
    return this._legacyPosterId ?? "";
  }
  addToComposer(e) {
    e.push(this._isWallItem);
    e.push(this._typeId);
    e.push(this.legacyPosterId);
  }
};
