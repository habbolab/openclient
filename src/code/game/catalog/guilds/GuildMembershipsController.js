var GuildMembershipsController = class {
  constructor(e) {
    this._catalog = e;
  }
  static {
    __name(this, "GuildMembershipsController");
  }
  _guildSelectorWidget = null;
  dispose() {
    this._catalog = null;
    this._guildSelectorWidget = null;
  }
  get catalog() {
    return this._catalog;
  }
  registerGuildSelectorWidget(e) {
    this._guildSelectorWidget = e;
    this._catalog?.connection?.send(new GetGuildMembershipsMessageComposer());
  }
  unregisterGuildSelectorWidget(e) {
    if (this._guildSelectorWidget === e) {
      this._guildSelectorWidget = null;
    }
  }
  onGuildMembershipsMessageEvent(e) {
    let t = e.guilds.slice(0, e.guilds.length);
    if (this._guildSelectorWidget != null && !this._guildSelectorWidget.disposed) {
      this._guildSelectorWidget.populateAndSelectFavorite(t);
      this._guildSelectorWidget.selectFirstOffer();
    }
  }
  onGuildVisualSettingsChanged(e) {
    if (this._guildSelectorWidget != null) {
      this._catalog?.connection?.send(new GetGuildMembershipsMessageComposer());
    }
  }
};
