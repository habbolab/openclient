var IlluminaChatBubbleMessage = class IlluminaChatBubbleMessage {
  static {
    __name(this, "IlluminaChatBubbleMessage");
  }
  static TYPE_TEXT = 0;
  static TYPE_HABBICON = 1;
  _type;
  _text;
  _habbiconId;
  constructor(e, text = "", r = 0) {
    this._type = e | 0;
    this._text = text;
    this._habbiconId = r | 0;
  }
  static text(e) {
    return new IlluminaChatBubbleMessage(IlluminaChatBubbleMessage.TYPE_TEXT, e);
  }
  static habbicon(e) {
    return new IlluminaChatBubbleMessage(IlluminaChatBubbleMessage.TYPE_HABBICON, "", e);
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
