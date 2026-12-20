var BanListCtrl = class extends UserListCtrl {
  static {
    __name(this, "BanListCtrl");
  }
  _selectedRow = -1;
  constructor(e) {
    super(e, false);
  }
  get selectedRow() {
    return this._selectedRow;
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
  getBgColor(e, t) {
    return e === this._selectedRow ? 4288329945 : super.getBgColor(e, t);
  }
  refreshColorsAfterClick(itemListWindow) {
    if (itemListWindow != null)
      for (let i = 0; i < this.userCount; i++) {
        let r = itemListWindow.getListItemAt(i);
        if (r != null) {
          r.color = this.getBgColor(i, false);
        }
      }
  }
};
