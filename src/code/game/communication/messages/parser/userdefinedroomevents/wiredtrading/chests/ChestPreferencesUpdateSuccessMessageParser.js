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
  parse(wrapper) {
    this._chestId = wrapper.readInteger();
    this._isNotificationPreferences = wrapper.readBoolean();
    return true;
  }
  get chestId() {
    return this._chestId;
  }
  get isNotificationPreferences() {
    return this._isNotificationPreferences;
  }
};
