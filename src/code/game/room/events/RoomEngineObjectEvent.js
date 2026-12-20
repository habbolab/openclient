var RoomEngineObjectEvent = class extends RoomEngineEvent {
  constructor(type, roomId, objectId, category, bubbles = false, cancelable = false, modifierKey = false) {
    super(type, roomId, bubbles, cancelable);
    this._objectId = objectId;
    this._category = category;
    this._modifierKey = modifierKey;
    this._modifierKey = !!this._modifierKey;
  }
  static {
    __name(this, "RoomEngineObjectEvent");
  }
  static SELECTED = "REOE_SELECTED";
  static DESELECTED = "REOE_DESELECTED";
  static ADDED = "REOE_ADDED";
  static REMOVED = "REOE_REMOVED";
  static UPDATED = "REOE_UPDATED";
  static PLACED = "REOE_PLACED";
  static PLACED_ON_USER = "REOE_PLACED_ON_USER";
  static CONTENT_UPDATED = "REOE_CONTENT_UPDATED";
  static REQUEST_MOVE = "REOE_REQUEST_MOVE";
  static REQUEST_ROTATE = "REOE_REQUEST_ROTATE";
  static REQUEST_PICKUP = "REOE_REQUEST_PICKUP";
  static MOUSE_ENTER = "REOE_MOUSE_ENTER";
  static MOUSE_LEAVE = "REOE_MOUSE_LEAVE";
  get objectId() {
    return this._objectId;
  }
  get category() {
    return this._category;
  }
  get modifierKey() {
    return this._modifierKey;
  }
};
