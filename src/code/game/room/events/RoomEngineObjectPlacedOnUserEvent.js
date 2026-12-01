var RoomEngineObjectPlacedOnUserEvent = class extends RoomEngineObjectEvent {
  static {
    __name(this, "RoomEngineObjectPlacedOnUserEvent");
  }
  _droppedObjectId;
  _droppedObjectCategory;
  constructor(e, t, r, a, s, o, d = false, c = false) {
    super(e, t, r, a, d, c);
    this._droppedObjectId = s;
    this._droppedObjectCategory = o;
  }
  get droppedObjectId() {
    return this._droppedObjectId;
  }
  get droppedObjectCategory() {
    return this._droppedObjectCategory;
  }
};
