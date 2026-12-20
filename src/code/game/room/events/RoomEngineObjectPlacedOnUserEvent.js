var RoomEngineObjectPlacedOnUserEvent = class extends RoomEngineObjectEvent {
  static {
    __name(this, "RoomEngineObjectPlacedOnUserEvent");
  }
  _droppedObjectId;
  _droppedObjectCategory;
  constructor(e, t, r, a, droppedObjectId, droppedObjectCategory, d = false, c = false) {
    super(e, t, r, a, d, c);
    this._droppedObjectId = droppedObjectId;
    this._droppedObjectCategory = droppedObjectCategory;
  }
  get droppedObjectId() {
    return this._droppedObjectId;
  }
  get droppedObjectCategory() {
    return this._droppedObjectCategory;
  }
};
