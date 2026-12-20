var JSONParseError = class extends Error {
  static {
    __name(this, "JSONParseError");
  }
  _location;
  _text;
  constructor(message = "", location = 0, text = "") {
    super(message);
    this.name = "JSONParseError";
    this._location = location;
    this._text = text;
  }
  get location() {
    return this._location;
  }
  get text() {
    return this._text;
  }
};
