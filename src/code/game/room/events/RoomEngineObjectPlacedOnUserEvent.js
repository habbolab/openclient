var RoomEngineObjectPlacedOnUserEvent = class extends RoomEngineObjectEvent {
  static {
    __name(this, "RoomEngineObjectPlacedOnUserEvent");
  }
  _droppedObjectId;
  _droppedObjectCategory;
  constructor(
    type,
    roomId,
    objectId,
    category,
    droppedObjectId,
    droppedObjectCategory,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, roomId, objectId, category, bubbles, cancelable);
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
