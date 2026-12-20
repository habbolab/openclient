var OfficialRoomListCtrl = class {
  constructor(navigator) {
    this._navigator = navigator;
    this._promotedRoomsListCtrl = new PromotedRoomsListCtrl(this._navigator);
  }
  static {
    __name(this, "OfficialRoomListCtrl");
  }
  _content = null;
  _list = null;
  _promotedRoomsListCtrl;
  dispose() {
    this._promotedRoomsListCtrl.dispose();
    this._navigator = null;
  }
  set content(content) {
    this._content = content;
    this._list = this._content?.findChildByName("item_list_official");
  }
  get content() {
    return this._content;
  }
  refresh() {
    if (this._navigator?.data.officialRooms == null || this._list == null) return;
    let visibleEntries = this.getVisibleEntries();
    this._list.autoArrangeItems = false;
    this.refreshPromotedRooms();
    for (let t = 0; ; t++) {
      let r = t % 2 !== 0;
      let a = this._list.getListItemAt(t + 1);
      if (t < visibleEntries.length) this.refreshEntry(true, r, a, visibleEntries[t]);
      else if (this.refreshEntry(false, r, a, null)) break;
    }
    this._list.autoArrangeItems = true;
  }
  getVisibleEntries() {
    let entries = this._navigator?.data.officialRooms?.entries ?? [];
    let t = [];
    let r = 0;
    for (let a of entries)
      if (a.folderId > 0) {
        if (a.folderId === r) {
          t.push(a);
        }
      } else {
        r = a.open ? a.index : 0;
        t.push(a);
      }
    return t;
  }
  refreshEntry(e, t, r, officialRoomEntryData) {
    let officialRoomEntryManager = this._navigator?.officialRoomEntryManager;
    let o = r;
    if (o == null) {
      if (!e || officialRoomEntryManager == null) return true;
      o = officialRoomEntryManager.createEntry(t);
      this._list?.addListItem(o);
    }
    if (officialRoomEntryManager != null && officialRoomEntryData != null) {
      officialRoomEntryManager.refreshEntry(o, e, officialRoomEntryData);
    }
    return false;
  }
  refreshPromotedRooms() {
    let e = this._list?.getListItemAt(0);
    if (e != null) {
      this._promotedRoomsListCtrl.refresh(e, this._navigator?.data.promotedRooms?.entries ?? []);
    }
  }
};
