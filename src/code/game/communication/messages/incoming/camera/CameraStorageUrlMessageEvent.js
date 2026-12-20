var CameraStorageUrlMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraStorageUrlMessageEvent");
  }
  constructor(callback) {
    super(callback, CameraStorageUrlMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
