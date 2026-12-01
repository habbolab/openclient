var InitCameraMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "InitCameraMessageEvent");
  }
  constructor(e) {
    super(e, InitCameraMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
