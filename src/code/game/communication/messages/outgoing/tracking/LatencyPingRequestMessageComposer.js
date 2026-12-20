var LatencyPingRequestMessageComposer = class {
  static {
    __name(this, "LatencyPingRequestMessageComposer");
  }
  _id;
  constructor(id) {
    this._id = id;
  }
  getMessageArray() {
    return [this._id];
  }
  dispose() {}
};
