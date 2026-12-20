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
  refresh(e, t) {
    this.clearGroupViews();
    let r = e === HabbiconTabMode.FAVOURITES;
    this.trayTitle.text = r ? "${habbicon_book.tab.favourited}" : "${habbicon_book.tab.owned}";
    this.traySummary.text = this.resolveSummaryText(r, t);
    if (t != null)
      for (let a of t) {
        if (a == null) continue;
        let habbiconCollectionTrayGroupView = new HabbiconCollectionTrayGroupView(
          this._groupTemplate,
          this._tileTemplate,
          this._controller,
          this._tileClickCallback,
        );
        habbiconCollectionTrayGroupView.initialize(a);
        this.trayGroupList.addListItem(habbiconCollectionTrayGroupView.window);
        this._groupViews.push(habbiconCollectionTrayGroupView);
      }
    this.trayGroupList.scrollV = 0;
    this._window.visible = true;
  }
  refreshEntry(habbiconEntryModel) {
    if (habbiconEntryModel != null) {
      for (let t of this._groupViews)
        if (this.matchesEntryGroup(t.group, habbiconEntryModel)) {
          t.refreshEntry(habbiconEntryModel);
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
    for (let e of this._groupViews) e.dispose();
    this._groupViews.length = 0;
  }
  removeTemplatesFromLayout() {
    if (this.trayGroupList.getListItemIndex(this._groupTemplate) > -1) {
      this.trayGroupList.removeListItem(this._groupTemplate);
    }
  }
  resolveSummaryText(e, t) {
    return t == null || t.length === 0
      ? e
        ? "${habbicon_book.tray.empty.favourited}"
        : "${habbicon_book.tray.empty.owned}"
      : this._controller.localizationManager.getLocalizationWithParams(
          e ? "habbicon_book.tray.favourited.summary" : "habbicon_book.tray.owned.summary",
          "",
          "count",
          String(this.countEntries(t)),
        );
  }
  countEntries(e) {
    let t = 0;
    for (let r of e)
      if (r != null && r.habbicons != null) {
        t += r.habbicons.length;
      }
    return t;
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
