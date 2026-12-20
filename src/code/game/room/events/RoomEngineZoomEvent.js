var RoomEngineZoomEvent = class RoomEngineZoomEvent extends RoomEngineEvent {
  constructor(roomId, level, isFlipForced = false, bubbles = false, cancelable = false) {
    super(RoomEngineZoomEvent.ROOM_ZOOM, roomId, bubbles, cancelable);
    this._level = level;
    this._isFlipForced = isFlipForced;
  }
  static {
    __name(this, "RoomEngineZoomEvent");
  }
  static ROOM_ZOOM = "REE_ROOM_ZOOM";
  get level() {
    return this._level;
  }
  get isFlipForced() {
    return this._isFlipForced;
  }
};
