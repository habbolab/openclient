var GuildBadgeViewCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._guildMembershipsController = r;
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
  onGuildSelected = __name((t) => {
    if (this.disposed) return;
    let r = this._window?.findChildByName("badge")?.widget;
    if (r != null) {
      r.badgeId = t.badgeCode;
      r.groupId = t.guildId;
    }
  }, "onGuildSelected");
};
