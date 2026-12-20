var RoomEngineZoomEvent = class RoomEngineZoomEvent extends RoomEngineEvent {
  constructor(t, level, isFlipForced = false, s = false, o = false) {
    super(RoomEngineZoomEvent.ROOM_ZOOM, t, s, o);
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
