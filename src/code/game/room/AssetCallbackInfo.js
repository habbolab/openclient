var AssetCallbackInfo = class {
  static {
    __name(this, "AssetCallbackInfo");
  }
  _id;
  _listeners;
  constructor(e) {
    this._id = e;
    this._listeners = [];
  }
  get id() {
    return this._id;
  }
  get listeners() {
    return this._listeners;
  }
};
