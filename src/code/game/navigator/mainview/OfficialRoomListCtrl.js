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
    for (let index = 0; ; index++) {
      let alternate = index % 2 !== 0;
      let listItem = this._list.getListItemAt(index + 1);
      if (index < visibleEntries.length) this.refreshEntry(true, alternate, listItem, visibleEntries[index]);
      else if (this.refreshEntry(false, alternate, listItem, null)) break;
    }
    this._list.autoArrangeItems = true;
  }
  getVisibleEntries() {
    let entries = this._navigator?.data.officialRooms?.entries ?? [];
    let visibleEntries = [];
    let folderId = 0;
    for (let entry of entries)
      if (entry.folderId > 0) {
        if (entry.folderId === folderId) {
          visibleEntries.push(entry);
        }
      } else {
        folderId = entry.open ? entry.index : 0;
        visibleEntries.push(entry);
      }
    return visibleEntries;
  }
  refreshEntry(visible, alternate, existingItem, officialRoomEntryData) {
    let officialRoomEntryManager = this._navigator?.officialRoomEntryManager;
    let item = existingItem;
    if (item == null) {
      if (!visible || officialRoomEntryManager == null) return true;
      item = officialRoomEntryManager.createEntry(alternate);
      this._list?.addListItem(item);
    }
    if (officialRoomEntryManager != null && officialRoomEntryData != null) {
      officialRoomEntryManager.refreshEntry(item, visible, officialRoomEntryData);
    }
    return false;
  }
  refreshPromotedRooms() {
    let container = this._list?.getListItemAt(0);
    if (container != null) {
      this._promotedRoomsListCtrl.refresh(container, this._navigator?.data.promotedRooms?.entries ?? []);
    }
  }
};
