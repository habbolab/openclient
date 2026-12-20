var RaidProtectionSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RaidProtectionSettingsEvent");
  }
  constructor(callback) {
    super(callback, RaidProtectionSettingsParser);
  }
  getParser() {
    return this._parser;
  }
};
