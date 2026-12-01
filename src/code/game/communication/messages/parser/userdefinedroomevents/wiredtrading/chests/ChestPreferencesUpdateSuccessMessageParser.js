var ChestPreferencesUpdateSuccessMessageParser = class {
  static {
    __name(this, "ChestPreferencesUpdateSuccessMessageParser");
  }
  _chestId = 0;
  _isNotificationPreferences = false;
  flush() {
    this._chestId = 0;
    this._isNotificationPreferences = false;
    return true;
  }
  parse(e) {
    this._chestId = e.readInteger();
    this._isNotificationPreferences = e.readBoolean();
    return true;
  }
  get chestId() {
    return this._chestId;
  }
  get isNotificationPreferences() {
    return this._isNotificationPreferences;
  }
};
