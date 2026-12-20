var OpenPetPackageResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenPetPackageResultMessageEvent");
  }
  constructor(callback) {
    super(callback, OpenPetPackageResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
