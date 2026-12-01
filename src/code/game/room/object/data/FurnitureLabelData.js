var FurnitureLabelData = class FurnitureLabelData {
  static {
    __name(this, "FurnitureLabelData");
  }
  static TYPE_LABEL = 0;
  static TYPE_REGION = 1;
  static DEFAULT_COLOR = 4278912;
  static VISIBILITY_EVERYONE = 0;
  static VISIBILITY_WIRED_INSPECTORS = 1;
  _type;
  _furnitureId;
  _text;
  _bubbleColor;
  _visibility;
  _alwaysOpen;
  constructor(
    e,
    t,
    r = FurnitureLabelData.TYPE_LABEL,
    a = FurnitureLabelData.DEFAULT_COLOR,
    s = FurnitureLabelData.VISIBILITY_WIRED_INSPECTORS,
    o = false,
  ) {
    this._type = r | 0;
    this._furnitureId = e | 0;
    this._text = t;
    this._bubbleColor = a | 0;
    this._visibility = s | 0;
    this._alwaysOpen = !!o;
  }
  get type() {
    return this._type;
  }
  get furnitureId() {
    return this._furnitureId;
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
  equals(e) {
    return (
      e != null &&
      e.type === this._type &&
      e.furnitureId === this._furnitureId &&
      e.text === this._text &&
      e.bubbleColor === this._bubbleColor &&
      e.visibility === this._visibility &&
      e.alwaysOpen === this._alwaysOpen
    );
  }
};
