var GuildForumSelectorCatalogWidget = class extends GuildSelectorCatalogWidget {
  static {
    __name(this, "GuildForumSelectorCatalogWidget");
  }
  constructor(e, t) {
    super(e, t);
  }
  filterGroupMemberships(e) {
    let t = this._guildMembershipsController?.catalog;
    let r = t?.sessionDataManager?.userId ?? -1;
    let a = t?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) ?? false;
    return e.filter((s) => s.hasForum || s.ownerId === r || a);
  }
  selectGroup(e) {
    super.selectGroup(e);
    this.events?.dispatchEvent?.(
      new CatalogWidgetShowWarningTextEvent(e.hasForum ? "${catalog.alert.group_has_forum}" : ""),
    );
  }
};
