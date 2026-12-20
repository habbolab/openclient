var RenamePetResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RenamePetResultEvent");
  }
  constructor(callback) {
    super(callback, RenamePetResultParser);
  }
  getParser() {
    return this._parser;
  }
};
