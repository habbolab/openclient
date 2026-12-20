var GuildBadgeViewCatalogWidget = class extends CatalogWidget {
  constructor(window, guildMembershipsController) {
    super(window);
    this._guildMembershipsController = guildMembershipsController;
  }
  static {
    __name(this, "GuildBadgeViewCatalogWidget");
  }
  init() {
    return super.init()
      ? (this.attachWidgetView(CatalogWidgetEnum.GUILD_BADGE_VIEW),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.GUILD_SELECTED, this.onGuildSelected),
        true)
      : false;
  }
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.GUILD_SELECTED, this.onGuildSelected);
      this._guildMembershipsController = null;
    }
    super.dispose();
  }
  onGuildSelected = __name((event) => {
    if (this.disposed) return;
    let widget = this._window?.findChildByName("badge")?.widget;
    if (widget != null) {
      widget.badgeId = event.badgeCode;
      widget.groupId = event.guildId;
    }
  }, "onGuildSelected");
};
