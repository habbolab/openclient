var InitCameraMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InitCameraMessageEvent");
  }
  constructor(callback) {
    super(callback, InitCameraMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
