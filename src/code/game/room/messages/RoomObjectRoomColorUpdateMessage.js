var RoomObjectRoomColorUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(type, color, light, bgOnly) {
    super(null, null);
    this._type = type;
    this._color = color;
    this._light = light;
    this._bgOnly = bgOnly;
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
