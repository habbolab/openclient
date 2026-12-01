var RaidProtectionSettingsResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RaidProtectionSettingsResultEvent");
  }
  constructor(e) {
    super(e, RaidProtectionSettingsResultParser);
  }
  getParser() {
    return this._parser;
  }
};
