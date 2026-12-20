var UseProductItem = class {
  constructor(
    id,
    category,
    name,
    requestRoomObjectId,
    targetRoomObjectId,
    requestInventoryStripId = -1,
    replace = false,
  ) {
    this._id = id;
    this._category = category;
    this._name = name;
    this._requestRoomObjectId = requestRoomObjectId;
    this._targetRoomObjectId = targetRoomObjectId;
    this._requestInventoryStripId = requestInventoryStripId;
    this._replace = replace;
  }
  static {
    __name(this, "UseProductItem");
  }
  dispose() {}
  get id() {
    return this._id;
  }
  get category() {
    return this._category;
  }
  get name() {
    return this._name;
  }
  get requestRoomObjectId() {
    return this._requestRoomObjectId;
  }
  get targetRoomObjectId() {
    return this._targetRoomObjectId;
  }
  get requestInventoryStripId() {
    return this._requestInventoryStripId;
  }
  get replace() {
    return this._replace;
  }
};
