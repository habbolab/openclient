var DesktopLayoutManager = class DesktopLayoutManager {
  static {
    __name(this, "DesktopLayoutManager");
  }
  static ROOM_VIEW = "room_view";
  static ROOM_NEW_CHAT = "room_new_chat";
  static ROOM_WIDGET = "room_widget";
  static BOTTOM_MARGIN = 47;
  _layoutContainer = null;
  dispose() {
    this._layoutContainer?.dispose();
    this._layoutContainer = null;
  }
  setLayout(e, t, r) {
    if (e == null || t == null) throw new Error("Unable to set room desktop layout.");
    this._layoutContainer = t.buildFromXML(e, 0);
    if (this._layoutContainer == null) throw new Error("Failed to build layout from XML.");
    this._layoutContainer.width = this._layoutContainer.desktop.width;
    this._layoutContainer.height = this._layoutContainer.desktop.height;
    this._layoutContainer.desktop?.addChild(this._layoutContainer);
    let s = this._layoutContainer.findChildByTag("room_widget_infostand");
    if (s != null) {
      s.y -= DesktopLayoutManager.BOTTOM_MARGIN;
    }
    for (let o = 0; o < this._layoutContainer.numChildren; o++) {
      let d = this._layoutContainer.getChildAt(o);
      let c =
        WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_BOTTOM | WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_RIGHT;
      if (d != null && d.testParamFlag(c)) {
        d.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.trimContainer);
      }
    }
  }
  trimContainer = __name((e) => {
    let t = e.window;
    if (t == null || t.numChildren !== 1) return;
    let r = t.getChildAt(0);
    if (r != null) {
      t.width = r.width;
      t.height = r.height;
    }
  }, "trimContainer");
  getWidgetContainer(e, t) {
    if (t == null || this._layoutContainer == null) return null;
    if (
      e === RoomWidgetEnum.HIGH_SCORE_DISPLAY ||
      e === RoomWidgetEnum.WORD_QUIZZ ||
      e === RoomWidgetEnum.FURNITURE_LABEL
    )
      return this._layoutContainer.getChildByName("background_widgets");
    if (e === RoomWidgetEnum.CHAT_INPUT_WIDGET) return t.desktop;
    let r = null;
    for (let a of t.tags) {
      let s = String(a);
      if (s.indexOf(DesktopLayoutManager.ROOM_WIDGET) === 0) {
        r = s;
        break;
      }
    }
    return r == null ? null : this._layoutContainer.getChildByTag(r);
  }
  addWidgetWindow(e, t) {
    if (t == null) return false;
    let r = this.getWidgetContainer(e, t);
    return r == null
      ? false
      : e === RoomWidgetEnum.CHAT_INPUT_WIDGET
        ? (r.addChild(t), true)
        : ((t.x = 0), (t.y = 0), r.addChild(t), (r.width = t.width), (r.height = t.height), true);
  }
  removeWidgetWindow(e, t) {
    let r = this.getWidgetContainer(e, t);
    if (r != null && t != null) {
      r.removeChild(t);
    }
  }
  addRoomView(e) {
    if (e == null || this._layoutContainer == null) return false;
    let t = this._layoutContainer.getChildByTag(DesktopLayoutManager.ROOM_VIEW);
    return t == null ? false : (t.addChild(e), true);
  }
  get roomViewRect() {
    if (this._layoutContainer == null) return null;
    let e = this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_VIEW);
    if (e == null) return null;
    let t = e.rectangle;
    return t == null ? null : (t.offset(this._layoutContainer.x, this._layoutContainer.y), t);
  }
  getRoomView() {
    if (this._layoutContainer == null) return null;
    let e = this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_VIEW);
    return e != null && e.numChildren > 0 ? e.getChildAt(0) : null;
  }
  getChatContainer() {
    return this._layoutContainer == null
      ? null
      : this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_NEW_CHAT);
  }
};
