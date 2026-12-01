var DiscordPreferencesParser = class {
  static {
    __name(this, "DiscordPreferencesParser");
  }
  _preferences = null;
  get preferences() {
    return this._preferences;
  }
  flush() {
    this._preferences = null;
    return true;
  }
  parse(e) {
    this._preferences = DiscordPreferences.readFromData(e);
    return true;
  }
};
