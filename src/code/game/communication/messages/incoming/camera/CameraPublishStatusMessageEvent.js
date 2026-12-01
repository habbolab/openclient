var CameraPublishStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CameraPublishStatusMessageEvent");
  }
  constructor(e) {
    super(e, CameraPublishStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
