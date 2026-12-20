var RoomEventInfoCtrl = class RoomEventInfoCtrl {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "RoomEventInfoCtrl");
  }
  static TOOLBAR_EXTENSION_ID = "room_event_info";
  _window = null;
  _extensionView = null;
  _expanded = true;
  get disposed() {
    return this._navigator == null;
  }
  set expanded(expanded) {
    this._expanded = expanded;
  }
  dispose() {
    this.detachExtension();
    this._navigator = null;
    this._window?.dispose();
    this._window = null;
  }
  refresh() {
    let extensionView = this._navigator?.toolbar?.extensionView;
    if (!this._navigator || !extensionView || !this.enabled) return;
    let t = this._navigator.data.roomEventData != null;
    let currentRoomId = this._navigator.data.currentRoomId;
    let session = this._navigator.roomSessionManager.getSession(currentRoomId);
    if (session == null) return;
    let currentRoomOwner = this._navigator.data.currentRoomOwner;
    let roomControllerLevel = session.roomControllerLevel;
    let d =
      currentRoomOwner ||
      this._navigator.data.eventMod ||
      roomControllerLevel === RoomControllerLevelEnum.ROOM_CONTROLLER;
    let c = d || roomControllerLevel === RoomControllerLevelEnum.GUILD_ADMIN;
    if (!t && !c) {
      this.detachExtension();
      return;
    }
    this.prepareWindow();
    if (this._window == null) return;
    let f = this._expanded && t && currentRoomOwner;
    this._window.findChildByName("event_bg_owner").visible = f;
    let l = this._expanded && t && !currentRoomOwner;
    this._window.findChildByName("event_bg_visitor").visible = l;
    let b = !this._expanded || !t;
    this._window.findChildByName("event_bg_contracted").visible = b;
    let _ = this._expanded && t && d;
    this._window.findChildByName("modify_link_region").visible = _;
    this._window.findChildByName("extend_event_region").visible = _ && this.canExtend();
    let u = !t && c;
    this._window.findChildByName("get_event").visible = u;
    this._window.findChildByName("create_link").visible = false;
    let p = this._expanded && t && !d;
    this._window.findChildByName("in_progress_txt").visible = p;
    let m = this._expanded && t;
    this._window.findChildByName("desc_txt").visible = m;
    this._window.findChildByName("header_txt").visible = t;
    this._window.visible = (t && (f || l || b || _ || p || m)) || u;
    if (t) {
      this._window.findChildByName("header_txt").caption = this._navigator.data.roomEventData.eventName;
      this._window.findChildByName("desc_txt").caption = this._navigator.data.roomEventData.eventDescription;
    }
    if (this._extensionView !== extensionView) {
      this.detachExtension();
    }
    if (!extensionView.hasExtension(RoomEventInfoCtrl.TOOLBAR_EXTENSION_ID)) {
      extensionView.attachExtension(RoomEventInfoCtrl.TOOLBAR_EXTENSION_ID, this._window, -1, [
        "next_quest_timer",
        "quest_tracker",
      ]);
      this._extensionView = extensionView;
    }
    this._window.x = 0;
    this._window.y = 0;
    this._window.height =
      this._expanded && t
        ? this._window.findChildByName("event_bg_visitor").height
        : this._window.findChildByName("event_bg_contracted").height;
  }
  close() {
    if (this._window != null && this._window.visible) {
      this._window.visible = false;
      this.detachExtension();
    }
  }
  detachExtension() {
    this._extensionView?.detachExtension(RoomEventInfoCtrl.TOOLBAR_EXTENSION_ID);
    this._extensionView = null;
  }
  get enabled() {
    let e =
      this._navigator?.getInteger("new.identity", 0) === 0 || !this._navigator?.getBoolean("new.identity.hide.ui");
    return !!this._navigator?.getBoolean("eventinfo.enabled") && e;
  }
  canExtend() {
    let roomEventData = this._navigator?.data.roomEventData ?? null;
    if (roomEventData == null) return false;
    if (!this._navigator?.getBoolean("roomad.limit_total_time")) return true;
    let t = Date.now();
    let integer = this._navigator.getInteger("room_ad.duration.minutes", 120);
    let integer2 = this._navigator.getInteger("room_ad.maximum_total_time.minutes", 10080);
    return roomEventData.expirationDate.getTime() + integer * 60 * 1e3 < t + integer2 * 60 * 1e3;
  }
  onGetEventClick = __name((e) => {
    if (this._navigator != null) {
      if (this._navigator.data.roomEventData != null) {
        this._expanded = !this._expanded;
        this.refresh();
      } else {
        if (e.type === WindowMouseEvent.CLICK) {
          this._navigator.openCatalogRoomAdsPage();
        }
      }
    }
  }, "onGetEventClick");
  prepareWindow() {
    if (!(this._window != null || this._navigator == null)) {
      this._window = this._navigator.getXmlWindow("iro_event_info");
      if (this._window == null) throw new Error("Failed to build iro_event_info");
      this._window.findChildByName("modify_link_region").procedure = this.onModify;
      this._window.findChildByName("extend_event_region").procedure = this.onExtend;
      this._window.findChildByName("bg_region").addEventListener(WindowMouseEvent.CLICK, this.onGetEventClick);
    }
  }
  onModify = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._navigator?.roomEventViewCtrl?.show();
    }
  }, "onModify");
  onExtend = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._navigator?.data.roomEventData == null) return;
    let roomEventData = this._navigator.data.roomEventData;
    this._navigator.openCatalogRoomAdsExtendPage(
      roomEventData.eventName,
      roomEventData.eventDescription,
      roomEventData.expirationDate,
      roomEventData.categoryId,
    );
  }, "onExtend");
};
