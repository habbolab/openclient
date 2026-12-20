var RoomObjectFurnitureLabelUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(text, bubbleColor = 4278912, visibility = 1, alwaysOpen = false) {
    super(null, null);
    this._text = text;
    this._bubbleColor = bubbleColor;
    this._visibility = visibility;
    this._alwaysOpen = alwaysOpen;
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
