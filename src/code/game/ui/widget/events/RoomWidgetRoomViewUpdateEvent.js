var RoomWidgetRoomViewUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r = null, a = null, s = 0, o = false, d = false) {
    super(t, o, d);
    this.scale = s;
    this._rect = r;
    this._positionDelta = a;
  }
  static {
    __name(this, "RoomWidgetRoomViewUpdateEvent");
  }
  static ROOM_VIEW_POSITION_CHANGED = "RWRVUE_ROOM_VIEW_POSITION_CHANGED";
  static ROOM_VIEW_SCALE_CHANGED = "RWRVUE_ROOM_VIEW_SCALE_CHANGED";
  static ROOM_VIEW_SIZE_CHANGED = "RWRVUE_ROOM_VIEW_SIZE_CHANGED";
  _rect;
  _positionDelta;
  get rect() {
    return this._rect ? this._rect.clone() : null;
  }
  get positionDelta() {
    return this._positionDelta ? this._positionDelta.clone() : null;
  }
};
