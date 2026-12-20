var PromotedRoomsListCtrl = class PromotedRoomsListCtrl {
  constructor(navigator) {
    this._navigator = navigator;
    this._userCountRenderer = new UserCountRenderer(this._navigator);
    this._promotedRoomsGuestRoomListCtrl = new PromotedRoomsGuestRoomListCtrl(this._navigator);
  }
  static {
    __name(this, "PromotedRoomsListCtrl");
  }
  static CATEGORY_SPACING = 5;
  _userCountRenderer;
  _promotedRoomsGuestRoomListCtrl;
  dispose() {
    this._navigator = null;
    this._userCountRenderer.dispose();
    this._promotedRoomsGuestRoomListCtrl.dispose();
  }
  get disposed() {
    return this._navigator == null;
  }
  refresh(container, categories) {
    NavigatorUtil.hideChildren(container);
    let offsetY = 0;
    for (let i = 0; i < categories.length; i++) {
      let categoryContainer = this.getCategoryContainer(container, i);
      if (categoryContainer == null) {
        categoryContainer = this.createEntry(i);
        categoryContainer.id = i;
        container.addChild(categoryContainer);
      }
      this.refreshEntry(categoryContainer, categories[i]);
      categoryContainer.y = offsetY;
      offsetY += categoryContainer.height + PromotedRoomsListCtrl.CATEGORY_SPACING;
      categoryContainer.visible = true;
    }
    container.height = NavigatorUtil.getLowestPoint(container) > 0 ? NavigatorUtil.getLowestPoint(container) + 5 : 0;
  }
  createEntry(index) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_promoted_room_category");
    if (xmlWindow == null) throw new Error("Failed to build promoted room category");
    this.setProcedureAndId(xmlWindow, index, "enter_room_button", this.onEnterRoomButton);
    this.setProcedureAndId(xmlWindow, index, "leader_region", this.onLeaderRegion);
    this.setProcedureAndId(xmlWindow, index, "toggle_open_region", this.onToggleOpenRegion);
    this._navigator?.refreshButton(xmlWindow, "navi_room_icon", true, null, 0);
    return xmlWindow;
  }
  refreshEntry(entry, promotedRoomCategoryData) {
    if (this._navigator == null || promotedRoomCategoryData.bestRoom == null) return;
    let text = this._navigator.getText(`promotedroomcategory.${promotedRoomCategoryData.code}`);
    entry.findChildByName("category_name_txt").caption = text;
    entry.findChildByName("category_header").width = entry.findChildByName("category_name_txt").width + 13;
    this._navigator.registerParameter("navigator.promotedrooms.hidetopten", "category", text);
    this._navigator.registerParameter("navigator.promotedrooms.viewtopten", "category", text);
    entry.findChildByName("open_txt").caption = this._navigator.getText("navigator.promotedrooms.viewtopten");
    entry.findChildByName("close_txt").caption = this._navigator.getText("navigator.promotedrooms.hidetopten");
    entry.findChildByName("room_name_txt").caption = promotedRoomCategoryData.bestRoom.roomName;
    let childByName = entry.findChildByName("leader_name_txt");
    childByName.caption = promotedRoomCategoryData.bestRoom.showOwner
      ? promotedRoomCategoryData.bestRoom.ownerName
      : "";
    childByName.x = this.getLocationAfter(entry, "leader_name_caption_txt", 0);
    entry.findChildByName("arrow_down_icon").visible = promotedRoomCategoryData.open;
    entry.findChildByName("arrow_right_icon").visible = !promotedRoomCategoryData.open;
    entry.findChildByName("close_txt").visible = promotedRoomCategoryData.open;
    entry.findChildByName("open_txt").visible = !promotedRoomCategoryData.open;
    entry.findChildByName("arrow_down_icon").x = this.getLocationAfter(entry, "close_txt");
    entry.findChildByName("arrow_right_icon").x = this.getLocationAfter(entry, "open_txt");
    this._userCountRenderer.refreshUserCount(
      promotedRoomCategoryData.bestRoom.maxUserCount,
      entry.findChildByName("enter_room_button"),
      promotedRoomCategoryData.bestRoom.userCount,
      "${navigator.usercounttooltip.users}",
      222,
      35,
    );
    this.refreshAvatarImage(entry, promotedRoomCategoryData);
    let childByName2 = entry.findChildByName("item_list");
    if (childByName2 != null) {
      childByName2.visible = promotedRoomCategoryData.open;
      if (promotedRoomCategoryData.open) {
        childByName2.height = promotedRoomCategoryData.rooms.length * 17;
        this._promotedRoomsGuestRoomListCtrl.content = entry;
        this._promotedRoomsGuestRoomListCtrl.category = promotedRoomCategoryData;
        this._promotedRoomsGuestRoomListCtrl.refresh();
      }
    }
    entry.height = promotedRoomCategoryData.open ? NavigatorUtil.getLowestPoint(entry) + 3 : 90;
  }
  getCategoryContainer(list, index) {
    return list.getChildByID(index);
  }
  getLocationAfter(window, childName, spacing = 3) {
    let childByName = window.findChildByName(childName);
    return (childByName?.x ?? 0) + (childByName?.width ?? 0) + spacing;
  }
  setProcedureAndId(window, id, childName, callback) {
    let childByName = window.findChildByName(childName);
    if (childByName != null) {
      childByName.procedure = callback;
      childByName.id = id;
    }
  }
  onEnterRoomButton = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK) {
      let category = this.findCategory(window);
      if (category?.bestRoom != null) {
        if (this._navigator?.data) {
          this._navigator.data.roomSessionTags = new RoomSessionTags(category.code, "1");
        }
        this._navigator?.goToPrivateRoom(category.bestRoom.flatId);
        this._navigator?.closeNavigator();
      }
    }
  }, "onEnterRoomButton");
  onLeaderRegion = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK) {
      let category = this.findCategory(window);
      if (category?.bestRoom != null) {
        this._navigator?.trackGoogle("extendedProfile", "navigator_promotedRoom");
        this._navigator?.send(new GetExtendedProfileMessageComposer(category.bestRoom.ownerId));
      }
    }
  }, "onLeaderRegion");
  onToggleOpenRegion = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK && this._navigator?.data.promotedRooms != null) {
      for (let i = 0; i < this._navigator.data.promotedRooms.entries.length; i++) {
        let category = this._navigator.data.promotedRooms.entries[i];
        if (window.id !== i) {
          category.open = false;
        }
      }
      this.findCategory(window)?.toggleOpen();
      this._navigator.mainViewCtrl?.refresh();
    }
  }, "onToggleOpenRegion");
  findCategory(windowModel) {
    return this._navigator?.data.promotedRooms?.entries[windowModel.id] ?? null;
  }
  refreshAvatarImage(entry, promotedRoomCategoryData) {
    let widget = entry.findChildByName("avatar_image_widget")?.widget;
    if (widget != null) {
      widget.figure = promotedRoomCategoryData.leaderFigure;
    }
  }
};
