var OfficialRoomListCtrl = class {
  constructor(e) {
    this._navigator = e;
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
  set content(e) {
    this._content = e;
    this._list = this._content?.findChildByName("item_list_official");
  }
  get content() {
    return this._content;
  }
  refresh() {
    if (this._navigator?.data.officialRooms == null || this._list == null) return;
    let e = this.getVisibleEntries();
    this._list.autoArrangeItems = false;
    this.refreshPromotedRooms();
    for (let t = 0; ; t++) {
      let r = t % 2 !== 0;
      let a = this._list.getListItemAt(t + 1);
      if (t < e.length) this.refreshEntry(true, r, a, e[t]);
      else if (this.refreshEntry(false, r, a, null)) break;
    }
    this._list.autoArrangeItems = true;
  }
  getVisibleEntries() {
    let e = this._navigator?.data.officialRooms?.entries ?? [];
    let t = [];
    let r = 0;
    for (let a of e)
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
  refreshEntry(e, t, r, a) {
    let s = this._navigator?.officialRoomEntryManager;
    let o = r;
    if (o == null) {
      if (!e || s == null) return true;
      o = s.createEntry(t);
      this._list?.addListItem(o);
    }
    if (s != null && a != null) {
      s.refreshEntry(o, e, a);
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
