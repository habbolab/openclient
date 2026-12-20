var RoomObjectTileMouseEvent = class extends RoomObjectMouseEvent {
  constructor(
    type,
    roomObject,
    eventId,
    tileX,
    tileY,
    tileZ,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
    buttonDown = false,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, roomObject, eventId, altKey, ctrlKey, shiftKey, buttonDown, bubbles, cancelable);
    this._tileX = tileX;
    this._tileY = tileY;
    this._tileZ = tileZ;
  }
  static {
    __name(this, "RoomObjectTileMouseEvent");
  }
  get tileX() {
    return this._tileX;
  }
  get tileY() {
    return this._tileY;
  }
  get tileZ() {
    return this._tileZ;
  }
  get tileXAsInt() {
    return Math.trunc(this._tileX + 0.499);
  }
  get tileYAsInt() {
    return Math.trunc(this._tileY + 0.499);
  }
  get tileZAsInt() {
    return Math.trunc(this._tileZ + 0.499);
  }
};
