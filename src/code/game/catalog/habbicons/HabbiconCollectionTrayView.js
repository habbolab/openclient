var HabbiconCollectionTrayView = class {
  constructor(e, t, r, a, s) {
    this._controller = e;
    this._window = t;
    this._groupTemplate = r;
    this._tileTemplate = a;
    this._tileClickCallback = s;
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
        let s = new HabbiconCollectionTrayGroupView(
          this._groupTemplate,
          this._tileTemplate,
          this._controller,
          this._tileClickCallback,
        );
        s.initialize(a);
        this.trayGroupList.addListItem(s.window);
        this._groupViews.push(s);
      }
    this.trayGroupList.scrollV = 0;
    this._window.visible = true;
  }
  refreshEntry(e) {
    if (e != null) {
      for (let t of this._groupViews)
        if (this.matchesEntryGroup(t.group, e)) {
          t.refreshEntry(e);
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
  matchesEntryGroup(e, t) {
    return e == null
      ? false
      : e.collectionId === t.collectionId
        ? true
        : t.collectionTitle != null && e.title === t.collectionTitle;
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
