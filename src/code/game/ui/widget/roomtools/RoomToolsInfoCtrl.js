var RoomToolsInfoCtrl = class RoomToolsInfoCtrl extends RoomToolsCtrlBase {
  static {
    __name(this, "RoomToolsInfoCtrl");
  }
  static MARGIN = 12;
  static TAG_COLOR = 1800619;
  static TAG_COLOR_HOVER = 4696294;
  _roomToolsInfoCtrlRoomTags = [];
  _windowMotion = null;
  constructor(roomToolsWidget, windowManagerComponent, assetLibraryCollection) {
    super(roomToolsWidget, windowManagerComponent, assetLibraryCollection);
  }
  showRoomInfo(e, t, r, roomToolsInfoCtrlRoomTags) {
    if (this._window == null) {
      let content = this._assets?.getAssetByName("room_tools_info_xml")?.content;
      this._window = content != null ? this._widget?.windowManager?.buildFromXML(content) : null;
      if (this._window == null) return;
      this._window.procedure = this.onWindowEvent;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowEvent);
    }
    this.cancelCurrentMotion();
    this.clearCollapseTimer();
    this._isCollapsed = true;
    this.updatePosition();
    this._window.findChildByName("room_name").caption = t;
    this._window.findChildByName("room_owner").caption = r;
    if (roomToolsInfoCtrlRoomTags != null) {
      this._roomToolsInfoCtrlRoomTags = roomToolsInfoCtrlRoomTags;
      this._window.findChildByName("tag1_border").visible = roomToolsInfoCtrlRoomTags.length >= 1;
      this._window.findChildByName("tag2_border").visible = roomToolsInfoCtrlRoomTags.length >= 2;
      if (roomToolsInfoCtrlRoomTags.length >= 1) {
        this._window.findChildByName("tag1").caption = `#${this.trimTag(roomToolsInfoCtrlRoomTags[0])}`;
      }
      if (roomToolsInfoCtrlRoomTags.length >= 2) {
        this._window.findChildByName("tag2").caption = `#${this.trimTag(roomToolsInfoCtrlRoomTags[1])}`;
      }
      this.setCollapsed(false);
    }
  }
  updatePosition() {
    if (this._window == null) return;
    let e =
      (this._isCollapsed ? -this._window.width : 0) + this._widget.getRoomToolbarRight() + RoomToolsInfoCtrl.MARGIN;
    let t = this._window.desktop.height - RoomToolsCtrlBase.DISTANCE_FROM_BOTTOM - this._window.height;
    let chatInputY = this._widget.getChatInputY();
    if (chatInputY < t + this._window.height) {
      t = chatInputY - this._window.height - RoomToolsInfoCtrl.MARGIN;
    }
    this._window.position = new FlashPoint(e, t);
  }
  hide() {
    this.cancelCurrentMotion();
    this._isCollapsed = true;
    this.updatePosition();
    if (this._window?.visible) {
      this._window.visible = false;
    }
  }
  setCollapsed(isCollapsed) {
    if (
      this._isCollapsed === isCollapsed ||
      ((this._isCollapsed = isCollapsed), this._isCollapsed || this.collapseAfterDelay(), this._window == null)
    )
      return;
    this._window.visible = true;
    let t =
      (this._isCollapsed ? -this._window.width : 0) + this._widget.getRoomToolbarRight() + RoomToolsInfoCtrl.MARGIN;
    this.cancelCurrentMotion();
    this._windowMotion = new Queue(
      new EaseOut(new MoveTo(this._window, RoomToolsCtrlBase.COLLAPSE_MOVE_DURATION_MS, t, this._window.y), 1),
      new Callback(this.motionComplete),
    );
    Motions.runMotion(this._windowMotion);
  }
  setToolbarCollapsed(e) {
    if (this._window != null) {
      this.setCollapsed(e);
      this.cancelCurrentMotion();
      this._windowMotion = new EaseOut(
        new MoveTo(
          this._window,
          RoomToolsCtrlBase.COLLAPSE_MOVE_DURATION_MS,
          this._widget.getRoomToolbarRight() + RoomToolsInfoCtrl.MARGIN,
          this._window.y,
        ),
        1,
      );
      Motions.runMotion(this._windowMotion);
    }
  }
  get right() {
    return this._window != null ? this._window.width + this._window.x : 0;
  }
  cancelCurrentMotion() {
    if (this._windowMotion != null) {
      Motions.removeMotion(this._windowMotion);
      this._windowMotion = null;
    }
  }
  motionComplete = __name((e) => {
    this._windowMotion = null;
    if (this._isCollapsed && this._window != null) {
      this._window.visible = false;
    }
  }, "motionComplete");
  trimTag(e) {
    return e.length > 16 ? `${e.slice(0, 16)}...` : e;
  }
  onWindowEvent = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED) {
      this.updatePosition();
      return;
    }
    switch (e.type) {
      case WindowMouseEvent.CLICK:
        this.setCollapsed(true);
        break;
      case WindowMouseEvent.OVER:
        this.cancelWindowCollapse();
        break;
      case WindowMouseEvent.OUT:
        this.collapseIfPending();
        break;
    }
    if (!(e instanceof WindowMouseEvent) || this._window == null) return;
    let r = null;
    let a = "";
    if (t.name === "tag1_region") {
      r = this._window.findChildByName("tag1");
      a = this._roomToolsInfoCtrlRoomTags[0] ?? "";
    } else {
      if (t.name === "tag2_region") {
        r = this._window.findChildByName("tag2");
        a = this._roomToolsInfoCtrlRoomTags[1] ?? "";
      }
    }
    if (r != null)
      switch (e.type) {
        case WindowMouseEvent.HOVERING:
        case WindowMouseEvent.OVER:
          r.textColor = RoomToolsInfoCtrl.TAG_COLOR_HOVER;
          break;
        case WindowMouseEvent.OUT:
          r.textColor = RoomToolsInfoCtrl.TAG_COLOR;
          break;
        case WindowMouseEvent.CLICK:
          this.handler?.navigator?.performTagSearch(a);
          break;
      }
  }, "onWindowEvent");
};
