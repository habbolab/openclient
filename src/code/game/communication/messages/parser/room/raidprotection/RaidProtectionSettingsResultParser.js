var RaidProtectionSettingsResultParser = class {
  static {
    __name(this, "RaidProtectionSettingsResultParser");
  }
  static RESULT_SUCCESS = 0;
  static RESULT_FEATURE_DISABLED = 1;
  static RESULT_NO_PERMISSION = 2;
  static RESULT_ROOM_NOT_FOUND = 3;
  static RESULT_INVALID_SETTINGS = 4;
  static RESULT_RATE_LIMITED = 5;
  static RAID_SETTINGS_RESULT_FAILED = 6;
  _resultCode = 0;
  _settings = null;
  parse(e) {
    let t = e.readInteger();
    this._resultCode = e.readInteger();
    this._settings = RaidProtectionSettingsSnapshot.readAfterRoomId(t, e);
    return true;
  }
  flush() {
    this._resultCode = 0;
    this._settings = null;
    return true;
  }
  get resultCode() {
    return this._resultCode;
  }
  get settings() {
    return this._settings;
  }
};
