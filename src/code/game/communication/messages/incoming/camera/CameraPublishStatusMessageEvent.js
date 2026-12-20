var CameraPublishStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraPublishStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, CameraPublishStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
