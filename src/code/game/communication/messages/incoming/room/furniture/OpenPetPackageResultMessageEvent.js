var OpenPetPackageResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenPetPackageResultMessageEvent");
  }
  constructor(e) {
    super(e, OpenPetPackageResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
