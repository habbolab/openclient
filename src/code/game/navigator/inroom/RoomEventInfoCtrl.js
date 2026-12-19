var RoomEventInfoCtrl = class RoomEventInfoCtrl {
  constructor(e) {
    this._navigator = e;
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
  set expanded(e) {
    this._expanded = e;
  }
  dispose() {
    this.detachExtension();
    this._navigator = null;
    this._window?.dispose();
    this._window = null;
  }
  refresh() {
    let e = this._navigator?.toolbar?.extensionView;
    if (!this._navigator || !e || !this.enabled) return;
    let t = this._navigator.data.roomEventData != null;
    let r = this._navigator.data.currentRoomId;
    let a = this._navigator.roomSessionManager.getSession(r);
    if (a == null) return;
    let s = this._navigator.data.currentRoomOwner;
    let o = a.roomControllerLevel;
    let d = s || this._navigator.data.eventMod || o === RoomControllerLevelEnum.ROOM_CONTROLLER;
    let c = d || o === RoomControllerLevelEnum.GUILD_ADMIN;
    if (!t && !c) {
      this.detachExtension();
      return;
    }
    this.prepareWindow();
    if (this._window == null) return;
    let f = this._expanded && t && s;
    this._window.findChildByName("event_bg_owner").visible = f;
    let l = this._expanded && t && !s;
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
    if (this._extensionView !== e) {
      this.detachExtension();
    }
    if (!e.hasExtension(RoomEventInfoCtrl.TOOLBAR_EXTENSION_ID)) {
      e.attachExtension(RoomEventInfoCtrl.TOOLBAR_EXTENSION_ID, this._window, -1, [
        "next_quest_timer",
        "quest_tracker",
      ]);
      this._extensionView = e;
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
    let e = this._navigator?.data.roomEventData ?? null;
    if (e == null) return false;
    if (!this._navigator?.getBoolean("roomad.limit_total_time")) return true;
    let t = Date.now();
    let r = this._navigator.getInteger("room_ad.duration.minutes", 120);
    let a = this._navigator.getInteger("room_ad.maximum_total_time.minutes", 10080);
    return e.expirationDate.getTime() + r * 60 * 1e3 < t + a * 60 * 1e3;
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
    let r = this._navigator.data.roomEventData;
    this._navigator.openCatalogRoomAdsExtendPage(r.eventName, r.eventDescription, r.expirationDate, r.categoryId);
  }, "onExtend");
};
