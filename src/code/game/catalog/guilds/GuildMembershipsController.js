var GuildMembershipsController = class {
  constructor(catalog) {
    this._catalog = catalog;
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
  registerGuildSelectorWidget(guildSelectorWidget) {
    this._guildSelectorWidget = guildSelectorWidget;
    this._catalog?.connection?.send(new GetGuildMembershipsMessageComposer());
  }
  unregisterGuildSelectorWidget(guildSelectorCatalogWidget) {
    if (this._guildSelectorWidget === guildSelectorCatalogWidget) {
      this._guildSelectorWidget = null;
    }
  }
  onGuildMembershipsMessageEvent(guildMembershipsMessageEvent) {
    let guilds = guildMembershipsMessageEvent.guilds.slice(0, guildMembershipsMessageEvent.guilds.length);
    if (this._guildSelectorWidget != null && !this._guildSelectorWidget.disposed) {
      this._guildSelectorWidget.populateAndSelectFavorite(guilds);
      this._guildSelectorWidget.selectFirstOffer();
    }
  }
  onGuildVisualSettingsChanged(event) {
    if (this._guildSelectorWidget != null) {
      this._catalog?.connection?.send(new GetGuildMembershipsMessageComposer());
    }
  }
};
