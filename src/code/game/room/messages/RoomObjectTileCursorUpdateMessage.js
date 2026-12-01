var RoomObjectTileCursorUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s, o = false) {
    super(t, null);
    this._height = r;
    this._visible = a;
    this._sourceEventId = s;
    this._toggleVisibility = o;
  }
  static {
    __name(this, "RoomObjectTileCursorUpdateMessage");
  }
  get height() {
    return this._height;
  }
  get visible() {
    return this._visible;
  }
  get sourceEventId() {
    return this._sourceEventId;
  }
  get toggleVisibility() {
    return this._toggleVisibility;
  }
};
