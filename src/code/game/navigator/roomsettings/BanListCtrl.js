var BanListCtrl = class extends UserListCtrl {
  static {
    __name(this, "BanListCtrl");
  }
  _selectedRow = -1;
  constructor(navigator) {
    super(navigator, false);
  }
  get selectedRow() {
    return this._selectedRow;
  }
  refreshEntry(e, t, r, a) {
    if (t === this._selectedRow) {
      let n = e.getListItemAt(t);
      if (r == null || n?.findChildByName("user_info_region")?.id !== r.userId) {
        this._selectedRow = -1;
      }
    }
    return super.refreshEntry(e, t, r, a);
  }
  getRowView() {
    return this._navigator?.getXmlWindow("ros_banned_user");
  }
  onBgMouseClick(windowEvent) {
    let target = windowEvent.target;
    let parent = target?.parent;
    if (parent != null) {
      this._selectedRow = parent.id;
      this.refreshColorsAfterClick(target?.findParentByName("moderation_banned_users"));
    }
  }
  getBgColor(rowIndex, isHighlighted) {
    return rowIndex === this._selectedRow ? 4288329945 : super.getBgColor(rowIndex, isHighlighted);
  }
  refreshColorsAfterClick(itemListWindow) {
    if (itemListWindow != null)
      for (let i = 0; i < this.userCount; i++) {
        let listItem = itemListWindow.getListItemAt(i);
        if (listItem != null) {
          listItem.color = this.getBgColor(i, false);
        }
      }
  }
};
