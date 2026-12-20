var GuildSettingsData = class GuildSettingsData {
  static {
    __name(this, "GuildSettingsData");
  }
  static TYPE_REGULAR = 0;
  static RIGHTS_MEMBERS = 0;
  _guildType = GuildSettingsData.TYPE_REGULAR;
  _rightsLevel = GuildSettingsData.RIGHTS_MEMBERS;
  _isModified = false;
  constructor(guildEditData = null) {
    if (guildEditData != null) {
      this._guildType = guildEditData.guildType;
      this._rightsLevel = guildEditData.guildRightsLevel;
    }
  }
  get guildType() {
    return this._guildType;
  }
  set guildType(guildType) {
    if (guildType !== this._guildType) {
      this._isModified = true;
    }
    this._guildType = guildType;
  }
  get rightsLevel() {
    return this._rightsLevel;
  }
  set rightsLevel(rightsLevel) {
    if (rightsLevel !== this._rightsLevel) {
      this._isModified = true;
    }
    this._rightsLevel = rightsLevel;
  }
  get isModified() {
    return this._isModified;
  }
  resetModified() {
    this._isModified = false;
  }
};
