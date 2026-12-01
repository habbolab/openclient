var CameraSnapshotMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraSnapshotMessageEvent");
  }
  constructor(e) {
    super(e, CameraSnapshotMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
