var GuildForumSelectorCatalogWidget = class extends GuildSelectorCatalogWidget {
  static {
    __name(this, "GuildForumSelectorCatalogWidget");
  }
  constructor(e, guildMembershipsController) {
    super(e, guildMembershipsController);
  }
  filterGroupMemberships(e) {
    let catalog = this._guildMembershipsController?.catalog;
    let userId = catalog?.sessionDataManager?.userId ?? -1;
    let a = catalog?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) ?? false;
    return e.filter((s) => s.hasForum || s.ownerId === userId || a);
  }
  selectGroup(groupEntryData) {
    super.selectGroup(groupEntryData);
    this.events?.dispatchEvent?.(
      new CatalogWidgetShowWarningTextEvent(groupEntryData.hasForum ? "${catalog.alert.group_has_forum}" : ""),
    );
  }
};
