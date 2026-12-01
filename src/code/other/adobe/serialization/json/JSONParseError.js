var JSONParseError = class extends Error {
  static {
    __name(this, "JSONParseError");
  }
  _location;
  _text;
  constructor(e = "", t = 0, r = "") {
    super(e);
    this.name = "JSONParseError";
    this._location = t;
    this._text = r;
  }
  get location() {
    return this._location;
  }
  get text() {
    return this._text;
  }
};
