var ForwardToSomeRoomMessageComposer = class {
  static {
    __name(this, "ForwardToSomeRoomMessageComposer");
  }
  _type;
  constructor(type) {
    this._type = type;
  }
  getMessageArray() {
    return [this._type];
  }
  dispose() {
    this._type = null;
  }
};
