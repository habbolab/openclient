var HabbiconCollectionTrayView = class {
  constructor(controller, window, groupTemplate, tileTemplate, tileClickCallback) {
    this._controller = controller;
    this._window = window;
    this._groupTemplate = groupTemplate;
    this._tileTemplate = tileTemplate;
    this._tileClickCallback = tileClickCallback;
    this.removeTemplatesFromLayout();
  }
  static {
    __name(this, "HabbiconCollectionTrayView");
  }
  _groupViews = [];
  _disposed = false;
  refresh(tabMode, groups) {
    this.clearGroupViews();
    let isFavourites = tabMode === HabbiconTabMode.FAVOURITES;
    this.trayTitle.text = isFavourites ? "${habbicon_book.tab.favourited}" : "${habbicon_book.tab.owned}";
    this.traySummary.text = this.resolveSummaryText(isFavourites, groups);
    if (groups != null)
      for (let group of groups) {
        if (group == null) continue;
        let habbiconCollectionTrayGroupView = new HabbiconCollectionTrayGroupView(
          this._groupTemplate,
          this._tileTemplate,
          this._controller,
          this._tileClickCallback,
        );
        habbiconCollectionTrayGroupView.initialize(group);
        this.trayGroupList.addListItem(habbiconCollectionTrayGroupView.window);
        this._groupViews.push(habbiconCollectionTrayGroupView);
      }
    this.trayGroupList.scrollV = 0;
    this._window.visible = true;
  }
  refreshEntry(habbiconEntryModel) {
    if (habbiconEntryModel != null) {
      for (let groupView of this._groupViews)
        if (this.matchesEntryGroup(groupView.group, habbiconEntryModel)) {
          groupView.refreshEntry(habbiconEntryModel);
          return;
        }
    }
  }
  dispose() {
    if (!this._disposed) {
      this.clearGroupViews();
      this._controller = null;
      this._window = null;
      this._groupTemplate = null;
      this._tileTemplate = null;
      this._tileClickCallback = null;
      this._groupViews = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  clearGroupViews() {
    for (let groupView of this._groupViews) groupView.dispose();
    this._groupViews.length = 0;
  }
  removeTemplatesFromLayout() {
    if (this.trayGroupList.getListItemIndex(this._groupTemplate) > -1) {
      this.trayGroupList.removeListItem(this._groupTemplate);
    }
  }
  resolveSummaryText(isFavourites, groups) {
    return groups == null || groups.length === 0
      ? isFavourites
        ? "${habbicon_book.tray.empty.favourited}"
        : "${habbicon_book.tray.empty.owned}"
      : this._controller.localizationManager.getLocalizationWithParams(
          isFavourites ? "habbicon_book.tray.favourited.summary" : "habbicon_book.tray.owned.summary",
          "",
          "count",
          String(this.countEntries(groups)),
        );
  }
  countEntries(groups) {
    let count = 0;
    for (let group of groups)
      if (group != null && group.habbicons != null) {
        count += group.habbicons.length;
      }
    return count;
  }
  matchesEntryGroup(habbiconSetModel, habbiconEntryModel) {
    return habbiconSetModel == null
      ? false
      : habbiconSetModel.collectionId === habbiconEntryModel.collectionId
        ? true
        : habbiconEntryModel.collectionTitle != null && habbiconSetModel.title === habbiconEntryModel.collectionTitle;
  }
  get trayTitle() {
    return this._window.findChildByName("tray_title");
  }
  get traySummary() {
    return this._window.findChildByName("tray_summary");
  }
  get trayGroupList() {
    return this._window.findChildByName("tray_group_list");
  }
};
