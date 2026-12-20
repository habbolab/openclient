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
    let isWallItem = wrapper.readBoolean();
    let typeId = wrapper.readInteger();
    let legacyPosterId = wrapper.readString();
    return new ChestItemType(isWallItem, typeId, legacyPosterId === "" ? null : legacyPosterId);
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
  addToComposer(composer) {
    composer.push(this._isWallItem);
    composer.push(this._typeId);
    composer.push(this.legacyPosterId);
  }
};
