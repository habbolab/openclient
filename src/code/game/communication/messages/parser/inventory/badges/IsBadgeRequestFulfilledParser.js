var IsBadgeRequestFulfilledParser = class {
  static {
    __name(this, "IsBadgeRequestFulfilledParser");
  }
  _requestCode = "";
  _fulfilled = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._requestCode = wrapper.readString();
    this._fulfilled = wrapper.readBoolean();
    return true;
  }
  get requestCode() {
    return this._requestCode;
  }
  get fulfilled() {
    return this._fulfilled;
  }
};
