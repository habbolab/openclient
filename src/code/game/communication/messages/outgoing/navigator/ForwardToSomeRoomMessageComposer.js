var ForwardToSomeRoomMessageComposer = class {
  static {
    __name(this, "ForwardToSomeRoomMessageComposer");
  }
  _type;
  constructor(e) {
    this._type = e;
  }
  getMessageArray() {
    return [this._type];
  }
  dispose() {
    this._type = null;
  }
};
