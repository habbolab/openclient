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
  refresh(e, t) {
    NavigatorUtil.hideChildren(e);
    let r = 0;
    for (let i = 0; i < t.length; i++) {
      let s = this.getCategoryContainer(e, i);
      if (s == null) {
        s = this.createEntry(i);
        s.id = i;
        e.addChild(s);
      }
      this.refreshEntry(s, t[i]);
      s.y = r;
      r += s.height + PromotedRoomsListCtrl.CATEGORY_SPACING;
      s.visible = true;
    }
    e.height = NavigatorUtil.getLowestPoint(e) > 0 ? NavigatorUtil.getLowestPoint(e) + 5 : 0;
  }
  createEntry(e) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_promoted_room_category");
    if (xmlWindow == null) throw new Error("Failed to build promoted room category");
    this.setProcedureAndId(xmlWindow, e, "enter_room_button", this.onEnterRoomButton);
    this.setProcedureAndId(xmlWindow, e, "leader_region", this.onLeaderRegion);
    this.setProcedureAndId(xmlWindow, e, "toggle_open_region", this.onToggleOpenRegion);
    this._navigator?.refreshButton(xmlWindow, "navi_room_icon", true, null, 0);
    return xmlWindow;
  }
  refreshEntry(e, promotedRoomCategoryData) {
    if (this._navigator == null || promotedRoomCategoryData.bestRoom == null) return;
    let text = this._navigator.getText(`promotedroomcategory.${promotedRoomCategoryData.code}`);
    e.findChildByName("category_name_txt").caption = text;
    e.findChildByName("category_header").width = e.findChildByName("category_name_txt").width + 13;
    this._navigator.registerParameter("navigator.promotedrooms.hidetopten", "category", text);
    this._navigator.registerParameter("navigator.promotedrooms.viewtopten", "category", text);
    e.findChildByName("open_txt").caption = this._navigator.getText("navigator.promotedrooms.viewtopten");
    e.findChildByName("close_txt").caption = this._navigator.getText("navigator.promotedrooms.hidetopten");
    e.findChildByName("room_name_txt").caption = promotedRoomCategoryData.bestRoom.roomName;
    let childByName = e.findChildByName("leader_name_txt");
    childByName.caption = promotedRoomCategoryData.bestRoom.showOwner
      ? promotedRoomCategoryData.bestRoom.ownerName
      : "";
    childByName.x = this.getLocationAfter(e, "leader_name_caption_txt", 0);
    e.findChildByName("arrow_down_icon").visible = promotedRoomCategoryData.open;
    e.findChildByName("arrow_right_icon").visible = !promotedRoomCategoryData.open;
    e.findChildByName("close_txt").visible = promotedRoomCategoryData.open;
    e.findChildByName("open_txt").visible = !promotedRoomCategoryData.open;
    e.findChildByName("arrow_down_icon").x = this.getLocationAfter(e, "close_txt");
    e.findChildByName("arrow_right_icon").x = this.getLocationAfter(e, "open_txt");
    this._userCountRenderer.refreshUserCount(
      promotedRoomCategoryData.bestRoom.maxUserCount,
      e.findChildByName("enter_room_button"),
      promotedRoomCategoryData.bestRoom.userCount,
      "${navigator.usercounttooltip.users}",
      222,
      35,
    );
    this.refreshAvatarImage(e, promotedRoomCategoryData);
    let childByName2 = e.findChildByName("item_list");
    if (childByName2 != null) {
      childByName2.visible = promotedRoomCategoryData.open;
      if (promotedRoomCategoryData.open) {
        childByName2.height = promotedRoomCategoryData.rooms.length * 17;
        this._promotedRoomsGuestRoomListCtrl.content = e;
        this._promotedRoomsGuestRoomListCtrl.category = promotedRoomCategoryData;
        this._promotedRoomsGuestRoomListCtrl.refresh();
      }
    }
    e.height = promotedRoomCategoryData.open ? NavigatorUtil.getLowestPoint(e) + 3 : 90;
  }
  getCategoryContainer(e, t) {
    return e.getChildByID(t);
  }
  getLocationAfter(e, t, r = 3) {
    let childByName = e.findChildByName(t);
    return (childByName?.x ?? 0) + (childByName?.width ?? 0) + r;
  }
  setProcedureAndId(e, t, r, callback) {
    let childByName = e.findChildByName(r);
    if (childByName != null) {
      childByName.procedure = callback;
      childByName.id = t;
    }
  }
  onEnterRoomButton = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let category = this.findCategory(t);
      if (category?.bestRoom != null) {
        if (this._navigator?.data) {
          this._navigator.data.roomSessionTags = new RoomSessionTags(category.code, "1");
        }
        this._navigator?.goToPrivateRoom(category.bestRoom.flatId);
        this._navigator?.closeNavigator();
      }
    }
  }, "onEnterRoomButton");
  onLeaderRegion = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let category = this.findCategory(t);
      if (category?.bestRoom != null) {
        this._navigator?.trackGoogle("extendedProfile", "navigator_promotedRoom");
        this._navigator?.send(new GetExtendedProfileMessageComposer(category.bestRoom.ownerId));
      }
    }
  }, "onLeaderRegion");
  onToggleOpenRegion = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._navigator?.data.promotedRooms != null) {
      for (let i = 0; i < this._navigator.data.promotedRooms.entries.length; i++) {
        let s = this._navigator.data.promotedRooms.entries[i];
        if (t.id !== i) {
          s.open = false;
        }
      }
      this.findCategory(t)?.toggleOpen();
      this._navigator.mainViewCtrl?.refresh();
    }
  }, "onToggleOpenRegion");
  findCategory(windowModel) {
    return this._navigator?.data.promotedRooms?.entries[windowModel.id] ?? null;
  }
  refreshAvatarImage(e, promotedRoomCategoryData) {
    let widget = e.findChildByName("avatar_image_widget")?.widget;
    if (widget != null) {
      widget.figure = promotedRoomCategoryData.leaderFigure;
    }
  }
};
