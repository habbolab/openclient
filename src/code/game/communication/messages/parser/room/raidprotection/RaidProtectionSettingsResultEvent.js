var RaidProtectionSettingsResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RaidProtectionSettingsResultEvent");
  }
  constructor(callback) {
    super(callback, RaidProtectionSettingsResultParser);
  }
  getParser() {
    return this._parser;
  }
};
