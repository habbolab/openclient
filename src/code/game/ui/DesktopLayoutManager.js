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
  setLayout(e, windowManagerComponent, r) {
    if (e == null || windowManagerComponent == null) throw new Error("Unable to set room desktop layout.");
    this._layoutContainer = windowManagerComponent.buildFromXML(e, 0);
    if (this._layoutContainer == null) throw new Error("Failed to build layout from XML.");
    this._layoutContainer.width = this._layoutContainer.desktop.width;
    this._layoutContainer.height = this._layoutContainer.desktop.height;
    this._layoutContainer.desktop?.addChild(this._layoutContainer);
    let childByTag = this._layoutContainer.findChildByTag("room_widget_infostand");
    if (childByTag != null) {
      childByTag.y -= DesktopLayoutManager.BOTTOM_MARGIN;
    }
    for (let i = 0; i < this._layoutContainer.numChildren; i++) {
      let d = this._layoutContainer.getChildAt(i);
      let c =
        WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_BOTTOM | WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_RIGHT;
      if (d != null && d.testParamFlag(c)) {
        d.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.trimContainer);
      }
    }
  }
  trimContainer = __name((e) => {
    let window = e.window;
    if (window == null || window.numChildren !== 1) return;
    let r = window.getChildAt(0);
    if (r != null) {
      window.width = r.width;
      window.height = r.height;
    }
  }, "trimContainer");
  getWidgetContainer(e, windowModel) {
    if (windowModel == null || this._layoutContainer == null) return null;
    if (
      e === RoomWidgetEnum.HIGH_SCORE_DISPLAY ||
      e === RoomWidgetEnum.WORD_QUIZZ ||
      e === RoomWidgetEnum.FURNITURE_LABEL
    )
      return this._layoutContainer.getChildByName("background_widgets");
    if (e === RoomWidgetEnum.CHAT_INPUT_WIDGET) return windowModel.desktop;
    let r = null;
    for (let a of windowModel.tags) {
      let s = String(a);
      if (s.indexOf(DesktopLayoutManager.ROOM_WIDGET) === 0) {
        r = s;
        break;
      }
    }
    return r == null ? null : this._layoutContainer.getChildByTag(r);
  }
  addWidgetWindow(e, windowModel) {
    if (windowModel == null) return false;
    let widgetContainer = this.getWidgetContainer(e, windowModel);
    return widgetContainer == null
      ? false
      : e === RoomWidgetEnum.CHAT_INPUT_WIDGET
        ? (widgetContainer.addChild(windowModel), true)
        : ((windowModel.x = 0),
          (windowModel.y = 0),
          widgetContainer.addChild(windowModel),
          (widgetContainer.width = windowModel.width),
          (widgetContainer.height = windowModel.height),
          true);
  }
  removeWidgetWindow(e, windowModel) {
    let widgetContainer = this.getWidgetContainer(e, windowModel);
    if (widgetContainer != null && windowModel != null) {
      widgetContainer.removeChild(windowModel);
    }
  }
  addRoomView(windowModel) {
    if (windowModel == null || this._layoutContainer == null) return false;
    let childByTag = this._layoutContainer.getChildByTag(DesktopLayoutManager.ROOM_VIEW);
    return childByTag == null ? false : (childByTag.addChild(windowModel), true);
  }
  get roomViewRect() {
    if (this._layoutContainer == null) return null;
    let childByTag = this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_VIEW);
    if (childByTag == null) return null;
    let rectangle = childByTag.rectangle;
    return rectangle == null ? null : (rectangle.offset(this._layoutContainer.x, this._layoutContainer.y), rectangle);
  }
  getRoomView() {
    if (this._layoutContainer == null) return null;
    let childByTag = this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_VIEW);
    return childByTag != null && childByTag.numChildren > 0 ? childByTag.getChildAt(0) : null;
  }
  getChatContainer() {
    return this._layoutContainer == null
      ? null
      : this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_NEW_CHAT);
  }
};
