var BuildersClubPlacementWarningMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BuildersClubPlacementWarningMessageEvent");
  }
  constructor(e) {
    super(e, BuildersClubPlacementWarningMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
