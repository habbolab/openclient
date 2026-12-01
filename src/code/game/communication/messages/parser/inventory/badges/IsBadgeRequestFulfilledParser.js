var IsBadgeRequestFulfilledParser = class {
  static {
    __name(this, "IsBadgeRequestFulfilledParser");
  }
  _requestCode = "";
  _fulfilled = false;
  flush() {
    return true;
  }
  parse(e) {
    this._requestCode = e.readString();
    this._fulfilled = e.readBoolean();
    return true;
  }
  get requestCode() {
    return this._requestCode;
  }
  get fulfilled() {
    return this._fulfilled;
  }
};
