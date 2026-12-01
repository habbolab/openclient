var CameraStorageUrlMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraStorageUrlMessageEvent");
  }
  constructor(e) {
    super(e, CameraStorageUrlMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
