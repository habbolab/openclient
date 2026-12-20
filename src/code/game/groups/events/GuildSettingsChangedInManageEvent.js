var GuildSettingsChangedInManageEvent = class extends FlashEvent {
  static {
    __name(this, "GuildSettingsChangedInManageEvent");
  }
  static GUILD_VISUAL_SETTINGS_CHANGED = "GSCIME_GUILD_VISUAL_SETTINGS_CHANGED";
  _guildId;
  constructor(e, guildId, r = false, a = false) {
    super(e, r, a);
    this._guildId = guildId;
  }
  get guildId() {
    return this._guildId;
  }
};
