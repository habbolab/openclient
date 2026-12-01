var RaidProtectionSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RaidProtectionSettingsEvent");
  }
  constructor(e) {
    super(e, RaidProtectionSettingsParser);
  }
  getParser() {
    return this._parser;
  }
};
