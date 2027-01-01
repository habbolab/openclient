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
  refreshEntry(itemList, index, user, isHighlighted) {
    if (index === this._selectedRow) {
      let listItem = itemList.getListItemAt(index);
      if (user == null || listItem?.findChildByName("user_info_region")?.id !== user.userId) {
        this._selectedRow = -1;
      }
    }
    return super.refreshEntry(itemList, index, user, isHighlighted);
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
