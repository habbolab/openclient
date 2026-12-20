var GuildForumSelectorCatalogWidget = class extends GuildSelectorCatalogWidget {
  static {
    __name(this, "GuildForumSelectorCatalogWidget");
  }
  constructor(window, guildMembershipsController) {
    super(window, guildMembershipsController);
  }
  filterGroupMemberships(groupMemberships) {
    let catalog = this._guildMembershipsController?.catalog;
    let userId = catalog?.sessionDataManager?.userId ?? -1;
    let isEmployee = catalog?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) ?? false;
    return groupMemberships.filter(
      (groupEntryData) => groupEntryData.hasForum || groupEntryData.ownerId === userId || isEmployee,
    );
  }
  selectGroup(groupEntryData) {
    super.selectGroup(groupEntryData);
    this.events?.dispatchEvent?.(
      new CatalogWidgetShowWarningTextEvent(groupEntryData.hasForum ? "${catalog.alert.group_has_forum}" : ""),
    );
  }
};
