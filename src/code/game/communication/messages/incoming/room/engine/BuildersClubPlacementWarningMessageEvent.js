var BuildersClubPlacementWarningMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BuildersClubPlacementWarningMessageEvent");
  }
  constructor(callback) {
    super(callback, BuildersClubPlacementWarningMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
