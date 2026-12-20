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
  parse(wrapper) {
    this._message = wrapper.readString();
    this._url = wrapper.readString();
    return true;
  }
};
