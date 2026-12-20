var LookToMessageComposer = class {
  static {
    __name(this, "LookToMessageComposer");
  }
  _locX;
  _locY;
  constructor(locX, locY) {
    this._locX = locX | 0;
    this._locY = locY | 0;
  }
  getMessageArray() {
    return [this._locX, this._locY];
  }
  dispose() {}
};
