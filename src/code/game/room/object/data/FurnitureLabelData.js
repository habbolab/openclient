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
    furnitureId,
    text,
    type = FurnitureLabelData.TYPE_LABEL,
    bubbleColor = FurnitureLabelData.DEFAULT_COLOR,
    visibility = FurnitureLabelData.VISIBILITY_WIRED_INSPECTORS,
    alwaysOpen = false,
  ) {
    this._type = type | 0;
    this._furnitureId = furnitureId | 0;
    this._text = text;
    this._bubbleColor = bubbleColor | 0;
    this._visibility = visibility | 0;
    this._alwaysOpen = !!alwaysOpen;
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
  equals(furnitureLabelData) {
    return (
      furnitureLabelData != null &&
      furnitureLabelData.type === this._type &&
      furnitureLabelData.furnitureId === this._furnitureId &&
      furnitureLabelData.text === this._text &&
      furnitureLabelData.bubbleColor === this._bubbleColor &&
      furnitureLabelData.visibility === this._visibility &&
      furnitureLabelData.alwaysOpen === this._alwaysOpen
    );
  }
};
