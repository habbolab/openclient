var ModerationCautionParser = class {
  static {
    __name(this, "ModerationCautionParser");
  }
  _message = "";
  _url = "";
  get message() {
    return this._message;
  }
  get url() {
    return this._url;
  }
  flush() {
    this._message = "";
    this._url = "";
    return true;
  }
  parse(e) {
    this._message = e.readString();
    this._url = e.readString();
    return true;
  }
};
