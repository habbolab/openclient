var ChestItemType = class ChestItemType {
  static {
    __name(this, "ChestItemType");
  }
  _isWallItem;
  _typeId;
  _legacyPosterId;
  constructor(e, t, r) {
    this._isWallItem = e;
    this._typeId = t;
    this._legacyPosterId = r;
  }
  static readFromMessage(e) {
    let t = e.readBoolean();
    let r = e.readInteger();
    let a = e.readString();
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
