var OpenPetPackageRequestedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenPetPackageRequestedMessageEvent");
  }
  constructor(callback) {
    super(callback, OpenPetPackageRequestedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
