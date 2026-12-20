var RaidProtectionSettingsParser = class {
  static {
    __name(this, "RaidProtectionSettingsParser");
  }
  _settings = null;
  parse(wrapper) {
    this._settings = RaidProtectionSettingsSnapshot.readFromMessage(wrapper);
    return true;
  }
  flush() {
    this._settings = null;
    return true;
  }
  get settings() {
    return this._settings;
  }
};
