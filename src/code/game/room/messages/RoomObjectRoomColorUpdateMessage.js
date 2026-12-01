var RoomObjectRoomColorUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s) {
    super(null, null);
    this._type = t;
    this._color = r;
    this._light = a;
    this._bgOnly = s;
  }
  static {
    __name(this, "RoomObjectRoomColorUpdateMessage");
  }
  static BACKGROUND_COLOR = "RORCUM_BACKGROUND_COLOR";
  get type() {
    return this._type;
  }
  get color() {
    return this._color;
  }
  get light() {
    return this._light;
  }
  get bgOnly() {
    return this._bgOnly;
  }
};
