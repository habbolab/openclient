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
  onBgMouseClick(e) {
    let t = e.target;
    let r = t?.parent;
    if (r != null) {
      this._selectedRow = r.id;
      this.refreshColorsAfterClick(t?.findParentByName("moderation_banned_users"));
    }
  }
  getBgColor(e, t) {
    return e === this._selectedRow ? 4288329945 : super.getBgColor(e, t);
  }
  refreshColorsAfterClick(e) {
    if (e != null)
      for (let t = 0; t < this.userCount; t++) {
        let r = e.getListItemAt(t);
        if (r != null) {
          r.color = this.getBgColor(t, false);
        }
      }
  }
};
