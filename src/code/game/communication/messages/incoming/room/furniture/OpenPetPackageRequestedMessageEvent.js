var OpenPetPackageRequestedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenPetPackageRequestedMessageEvent");
  }
  constructor(e) {
    super(e, OpenPetPackageRequestedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
