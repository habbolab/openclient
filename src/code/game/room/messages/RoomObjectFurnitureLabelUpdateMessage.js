var RoomObjectFurnitureLabelUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r = 4278912, a = 1, s = false) {
    super(null, null);
    this._text = t;
    this._bubbleColor = r;
    this._visibility = a;
    this._alwaysOpen = s;
    this._bubbleColor |= 0;
    this._visibility |= 0;
    this._alwaysOpen = !!this._alwaysOpen;
  }
  static {
    __name(this, "RoomObjectFurnitureLabelUpdateMessage");
  }
  get text() {
    return this._text;
  }
  get bubbleColor() {
    return this._bubbleColor;
  }
  get visibility() {
    return this._visibility;
  }
  get alwaysOpen() {
    return this._alwaysOpen;
  }
};
