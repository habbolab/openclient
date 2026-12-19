var _ic167bb86288609 = class _ic167bb86288609 {
  static {
    __name(this, "InstantMessageContentData_");
  }
  constructor(e, t = "", r = 0) {
    this._messageType = e;
    this._messageText = t;
    this._habbiconId = r;
  }
  static TYPE_TEXT = 0;
  static TYPE_HABBICON = 1;
  static parse(e) {
    switch (e.readInteger()) {
      case _ic167bb86288609.TYPE_TEXT:
        return new _ic167bb86288609(_ic167bb86288609.TYPE_TEXT, e.readString(), 0);
      case _ic167bb86288609.TYPE_HABBICON:
        return new _ic167bb86288609(_ic167bb86288609.TYPE_HABBICON, "", e.readInteger());
    }
    return new _ic167bb86288609(_ic167bb86288609.TYPE_TEXT, "", 0);
  }
  get messageType() {
    return this._messageType;
  }
  get messageText() {
    return this._messageText;
  }
  get habbiconId() {
    return this._habbiconId;
  }
};
