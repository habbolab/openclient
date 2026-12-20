var UserListCtrl = class UserListCtrl {
  constructor(navigator, isFriendList) {
    this._isFriendList = isFriendList;
    this._navigator = navigator;
  }
  static {
    __name(this, "UserListCtrl");
  }
  static DISPLAY_LIMIT = 200;
  _navigator;
  _userCount = 0;
  get disposed() {
    return this._navigator == null;
  }
  get userCount() {
    return this._userCount;
  }
  dispose() {
    this._navigator = null;
  }
  refresh(itemListWindow, users, filterText, highlightedUserId) {
    let visibleUsers = [];
    let lowerFilter = filterText.toLowerCase();
    for (let user of users)
      if (
        ((filterText === "" || user.userName.toLowerCase().includes(lowerFilter)) && visibleUsers.push(user),
        visibleUsers.length >= UserListCtrl.DISPLAY_LIMIT)
      )
        break;
    itemListWindow.autoArrangeItems = false;
    for (
      let rowIndex = 0;
      !this.refreshEntry(itemListWindow, rowIndex, visibleUsers[rowIndex] ?? null, highlightedUserId);
      rowIndex++
    );
    itemListWindow.autoArrangeItems = true;
    itemListWindow.invalidate();
    this._userCount = visibleUsers.length;
  }
  getRowView() {
    return this._navigator?.getXmlWindow(this._isFriendList ? "ros_friend" : "ros_flat_controller");
  }
  getBgColor(rowIndex, isHighlighted) {
    return isHighlighted ? 4290173439 : rowIndex % 2 !== 0 ? 4294967295 : 4293519841;
  }
  onBgMouseClick(windowEvent) {
    if (this._navigator == null) return;
    let target = windowEvent.target;
    if (target != null) {
      if (this._isFriendList) {
        this._navigator.send(new AssignRightsMessageComposer(target.id));
        return;
      }
      this._navigator.send(new RemoveRightsMessageComposer([target.id]));
    }
  }
  getListEntry(rowId) {
    let rowView = this.getRowView();
    let backgroundRegion = rowView.findChildByName("bg_region");
    backgroundRegion?.addEventListener(WindowMouseEvent.CLICK, this.onRowBgMouseClick);
    backgroundRegion?.addEventListener(WindowMouseEvent.OVER, this.onBgMouseOver);
    backgroundRegion?.addEventListener(WindowMouseEvent.OUT, this.onBgMouseOut);
    ExtendedProfileIcon.setup(rowView, this.onUserInfoMouseClick);
    rowView.id = rowId;
    return rowView;
  }
  refreshEntry(itemListWindow, rowIndex, bannedUserData, highlightedUserId) {
    let listItem = itemListWindow.getListItemAt(rowIndex);
    if (listItem == null) {
      if (bannedUserData == null) return true;
      listItem = this.getListEntry(rowIndex);
      itemListWindow.addListItem(listItem);
    }
    if (bannedUserData != null) {
      listItem.color = this.getBgColor(rowIndex, bannedUserData.userId === highlightedUserId);
      this.refreshEntryDetails(listItem, bannedUserData);
      listItem.visible = true;
      listItem.height = 20;
    } else {
      listItem.height = 0;
      listItem.visible = false;
    }
    return false;
  }
  refreshEntryDetails(rowView, bannedUserData) {
    rowView.findChildByName("user_name_txt").caption = bannedUserData.userName;
    let backgroundRegion = rowView.findChildByName("bg_region");
    if (backgroundRegion != null) {
      backgroundRegion.id = bannedUserData.userId;
    }
    let userInfoRegion = rowView.findChildByName("user_info_region");
    if (userInfoRegion != null) {
      userInfoRegion.id = bannedUserData.userId;
    }
    ExtendedProfileIcon.setUserInfoState(false, rowView);
  }
  onBgMouseOver = __name((event) => {
    let parent = event.target?.parent;
    if (parent == null) return;
    parent.color = this.getBgColor(-1, true);
    let arrowIcon = parent.findChildByName("arrow_icon");
    if (arrowIcon != null) {
      arrowIcon.visible = true;
    }
  }, "onBgMouseOver");
  onBgMouseOut = __name((event) => {
    let parent = event.target?.parent;
    if (parent == null) return;
    parent.color = this.getBgColor(parent.id, false);
    let arrowIcon = parent.findChildByName("arrow_icon");
    if (arrowIcon != null) {
      arrowIcon.visible = false;
    }
  }, "onBgMouseOut");
  onUserInfoMouseClick = __name((event) => {
    let userId = event.target?.id ?? 0;
    if (!(this._navigator == null || userId <= 0)) {
      this._navigator.trackGoogle("extendedProfile", "navigator_roomSettingsUsersList");
      this._navigator.send(new GetExtendedProfileMessageComposer(userId));
    }
  }, "onUserInfoMouseClick");
  onRowBgMouseClick = __name((event) => {
    this.onBgMouseClick(event);
  }, "onRowBgMouseClick");
};
