var RenamePetResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RenamePetResultEvent");
  }
  constructor(e) {
    super(e, RenamePetResultParser);
  }
  getParser() {
    return this._parser;
  }
};
