var GuildSettingsChangedInManageEvent = class extends FlashEvent {
  static {
    __name(this, "GuildSettingsChangedInManageEvent");
  }
  static GUILD_VISUAL_SETTINGS_CHANGED = "GSCIME_GUILD_VISUAL_SETTINGS_CHANGED";
  _guildId;
  constructor(type, guildId, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._guildId = guildId;
  }
  get guildId() {
    return this._guildId;
  }
};
