var EnterOneWayDoorMessageComposer = class {
  static {
    __name(this, "EnterOneWayDoorMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
