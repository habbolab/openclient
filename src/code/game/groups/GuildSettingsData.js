var GuildSettingsData = class GuildSettingsData {
  static {
    __name(this, "GuildSettingsData");
  }
  static TYPE_REGULAR = 0;
  static RIGHTS_MEMBERS = 0;
  _guildType = GuildSettingsData.TYPE_REGULAR;
  _rightsLevel = GuildSettingsData.RIGHTS_MEMBERS;
  _isModified = false;
  constructor(e = null) {
    if (e != null) {
      this._guildType = e.guildType;
      this._rightsLevel = e.guildRightsLevel;
    }
  }
  get guildType() {
    return this._guildType;
  }
  set guildType(e) {
    if (e !== this._guildType) {
      this._isModified = true;
    }
    this._guildType = e;
  }
  get rightsLevel() {
    return this._rightsLevel;
  }
  set rightsLevel(e) {
    if (e !== this._rightsLevel) {
      this._isModified = true;
    }
    this._rightsLevel = e;
  }
  get isModified() {
    return this._isModified;
  }
  resetModified() {
    this._isModified = false;
  }
};
