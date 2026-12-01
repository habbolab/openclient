var ConvertGlobalRoomIdMessageComposer = class {
  static {
    __name(this, "ConvertGlobalRoomIdMessageComposer");
  }
  constructor(e) {
    this._flatId = e;
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return [this._flatId];
  }
  dispose() {}
};
