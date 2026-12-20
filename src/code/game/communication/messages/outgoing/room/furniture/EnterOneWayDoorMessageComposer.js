var EnterOneWayDoorMessageComposer = class {
  static {
    __name(this, "EnterOneWayDoorMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
