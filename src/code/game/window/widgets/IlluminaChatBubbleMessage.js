var IlluminaChatBubbleMessage = class IlluminaChatBubbleMessage {
  static {
    __name(this, "IlluminaChatBubbleMessage");
  }
  static TYPE_TEXT = 0;
  static TYPE_HABBICON = 1;
  _type;
  _text;
  _habbiconId;
  constructor(type, text = "", habbiconId = 0) {
    this._type = type | 0;
    this._text = text;
    this._habbiconId = habbiconId | 0;
  }
  static text(text) {
    return new IlluminaChatBubbleMessage(IlluminaChatBubbleMessage.TYPE_TEXT, text);
  }
  static habbicon(habbiconId) {
    return new IlluminaChatBubbleMessage(IlluminaChatBubbleMessage.TYPE_HABBICON, "", habbiconId);
  }
  get type() {
    return this._type;
  }
  get textValue() {
    return this._text;
  }
  get habbiconId() {
    return this._habbiconId;
  }
};
