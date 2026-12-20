var AssetCallbackInfo = class {
  static {
    __name(this, "AssetCallbackInfo");
  }
  _id;
  _listeners;
  constructor(id) {
    this._id = id;
    this._listeners = [];
  }
  get id() {
    return this._id;
  }
  get listeners() {
    return this._listeners;
  }
};
