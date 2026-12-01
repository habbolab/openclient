var RoomEngineZoomEvent = class RoomEngineZoomEvent extends RoomEngineEvent {
  constructor(t, r, a = false, s = false, o = false) {
    super(RoomEngineZoomEvent.ROOM_ZOOM, t, s, o);
    this._level = r;
    this._isFlipForced = a;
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
