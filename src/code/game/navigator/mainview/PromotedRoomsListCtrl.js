var PromotedRoomsListCtrl = class PromotedRoomsListCtrl {
  constructor(e) {
    this._navigator = e;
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
    for (let a = 0; a < t.length; a++) {
      let s = this.getCategoryContainer(e, a);
      if (s == null) {
        s = this.createEntry(a);
        s.id = a;
        e.addChild(s);
      }
      this.refreshEntry(s, t[a]);
      s.y = r;
      r += s.height + PromotedRoomsListCtrl.CATEGORY_SPACING;
      s.visible = true;
    }
    e.height = NavigatorUtil.getLowestPoint(e) > 0 ? NavigatorUtil.getLowestPoint(e) + 5 : 0;
  }
  createEntry(e) {
    let t = this._navigator?.getXmlWindow("grs_promoted_room_category");
    if (t == null) throw new Error("Failed to build promoted room category");
    this.setProcedureAndId(t, e, "enter_room_button", this.onEnterRoomButton);
    this.setProcedureAndId(t, e, "leader_region", this.onLeaderRegion);
    this.setProcedureAndId(t, e, "toggle_open_region", this.onToggleOpenRegion);
    this._navigator?.refreshButton(t, "navi_room_icon", true, null, 0);
    return t;
  }
  refreshEntry(e, t) {
    if (this._navigator == null || t.bestRoom == null) return;
    let r = this._navigator.getText(`promotedroomcategory.${t.code}`);
    e.findChildByName("category_name_txt").caption = r;
    e.findChildByName("category_header").width = e.findChildByName("category_name_txt").width + 13;
    this._navigator.registerParameter("navigator.promotedrooms.hidetopten", "category", r);
    this._navigator.registerParameter("navigator.promotedrooms.viewtopten", "category", r);
    e.findChildByName("open_txt").caption = this._navigator.getText("navigator.promotedrooms.viewtopten");
    e.findChildByName("close_txt").caption = this._navigator.getText("navigator.promotedrooms.hidetopten");
    e.findChildByName("room_name_txt").caption = t.bestRoom.roomName;
    let a = e.findChildByName("leader_name_txt");
    a.caption = t.bestRoom.showOwner ? t.bestRoom.ownerName : "";
    a.x = this.getLocationAfter(e, "leader_name_caption_txt", 0);
    e.findChildByName("arrow_down_icon").visible = t.open;
    e.findChildByName("arrow_right_icon").visible = !t.open;
    e.findChildByName("close_txt").visible = t.open;
    e.findChildByName("open_txt").visible = !t.open;
    e.findChildByName("arrow_down_icon").x = this.getLocationAfter(e, "close_txt");
    e.findChildByName("arrow_right_icon").x = this.getLocationAfter(e, "open_txt");
    this._userCountRenderer.refreshUserCount(
      t.bestRoom.maxUserCount,
      e.findChildByName("enter_room_button"),
      t.bestRoom.userCount,
      "${navigator.usercounttooltip.users}",
      222,
      35,
    );
    this.refreshAvatarImage(e, t);
    let s = e.findChildByName("item_list");
    if (s != null) {
      s.visible = t.open;
      if (t.open) {
        s.height = t.rooms.length * 17;
        this._promotedRoomsGuestRoomListCtrl.content = e;
        this._promotedRoomsGuestRoomListCtrl.category = t;
        this._promotedRoomsGuestRoomListCtrl.refresh();
      }
    }
    e.height = t.open ? NavigatorUtil.getLowestPoint(e) + 3 : 90;
  }
  getCategoryContainer(e, t) {
    return e.getChildByID(t);
  }
  getLocationAfter(e, t, r = 3) {
    let a = e.findChildByName(t);
    return (a?.x ?? 0) + (a?.width ?? 0) + r;
  }
  setProcedureAndId(e, t, r, a) {
    let s = e.findChildByName(r);
    if (s != null) {
      s.procedure = a;
      s.id = t;
    }
  }
  onEnterRoomButton = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let r = this.findCategory(t);
      if (r?.bestRoom != null) {
        if (this._navigator?.data) {
          this._navigator.data.roomSessionTags = new RoomSessionTags(r.code, "1");
        }
        this._navigator?.goToPrivateRoom(r.bestRoom.flatId);
        this._navigator?.closeNavigator();
      }
    }
  }, "onEnterRoomButton");
  onLeaderRegion = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let r = this.findCategory(t);
      if (r?.bestRoom != null) {
        this._navigator?.trackGoogle("extendedProfile", "navigator_promotedRoom");
        this._navigator?.send(new GetExtendedProfileMessageComposer(r.bestRoom.ownerId));
      }
    }
  }, "onLeaderRegion");
  onToggleOpenRegion = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK && this._navigator?.data.promotedRooms != null) {
      for (let a = 0; a < this._navigator.data.promotedRooms.entries.length; a++) {
        let s = this._navigator.data.promotedRooms.entries[a];
        if (t.id !== a) {
          s.open = false;
        }
      }
      this.findCategory(t)?.toggleOpen();
      this._navigator.mainViewCtrl?.refresh();
    }
  }, "onToggleOpenRegion");
  findCategory(e) {
    return this._navigator?.data.promotedRooms?.entries[e.id] ?? null;
  }
  refreshAvatarImage(e, t) {
    let a = e.findChildByName("avatar_image_widget")?.widget;
    if (a != null) {
      a.figure = t.leaderFigure;
    }
  }
};
