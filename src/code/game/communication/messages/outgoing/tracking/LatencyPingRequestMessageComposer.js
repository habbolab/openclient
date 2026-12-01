var LatencyPingRequestMessageComposer = class {
  static {
    __name(this, "LatencyPingRequestMessageComposer");
  }
  _id;
  constructor(e) {
    this._id = e;
  }
  getMessageArray() {
    return [this._id];
  }
  dispose() {}
};
