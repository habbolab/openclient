var ConvertGlobalRoomIdMessageComposer = class {
  static {
    __name(this, "ConvertGlobalRoomIdMessageComposer");
  }
  constructor(flatId) {
    this._flatId = flatId;
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return [this._flatId];
  }
  dispose() {}
};
