var CameraSnapshotMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraSnapshotMessageEvent");
  }
  constructor(callback) {
    super(callback, CameraSnapshotMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
