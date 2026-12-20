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
  setLayout(layoutXml, windowManagerComponent, config) {
    if (layoutXml == null || windowManagerComponent == null) throw new Error("Unable to set room desktop layout.");
    this._layoutContainer = windowManagerComponent.buildFromXML(layoutXml, 0);
    if (this._layoutContainer == null) throw new Error("Failed to build layout from XML.");
    this._layoutContainer.width = this._layoutContainer.desktop.width;
    this._layoutContainer.height = this._layoutContainer.desktop.height;
    this._layoutContainer.desktop?.addChild(this._layoutContainer);
    let roomWidgetInfostand = this._layoutContainer.findChildByTag("room_widget_infostand");
    if (roomWidgetInfostand != null) {
      roomWidgetInfostand.y -= DesktopLayoutManager.BOTTOM_MARGIN;
    }
    for (let i = 0; i < this._layoutContainer.numChildren; i++) {
      let child = this._layoutContainer.getChildAt(i);
      let alignFlags =
        WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_BOTTOM | WindowParam.WINDOW_PARAM_ON_ACCOMMODATE_ALIGN_RIGHT;
      if (child != null && child.testParamFlag(alignFlags)) {
        child.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.trimContainer);
      }
    }
  }
  trimContainer = __name((event) => {
    let window = event.window;
    if (window == null || window.numChildren !== 1) return;
    let child = window.getChildAt(0);
    if (child != null) {
      window.width = child.width;
      window.height = child.height;
    }
  }, "trimContainer");
  getWidgetContainer(widgetType, windowModel) {
    if (windowModel == null || this._layoutContainer == null) return null;
    if (
      widgetType === RoomWidgetEnum.HIGH_SCORE_DISPLAY ||
      widgetType === RoomWidgetEnum.WORD_QUIZZ ||
      widgetType === RoomWidgetEnum.FURNITURE_LABEL
    )
      return this._layoutContainer.getChildByName("background_widgets");
    if (widgetType === RoomWidgetEnum.CHAT_INPUT_WIDGET) return windowModel.desktop;
    let widgetTag = null;
    for (let tag of windowModel.tags) {
      let tagName = String(tag);
      if (tagName.indexOf(DesktopLayoutManager.ROOM_WIDGET) === 0) {
        widgetTag = tagName;
        break;
      }
    }
    return widgetTag == null ? null : this._layoutContainer.getChildByTag(widgetTag);
  }
  addWidgetWindow(widgetType, windowModel) {
    if (windowModel == null) return false;
    let widgetContainer = this.getWidgetContainer(widgetType, windowModel);
    return widgetContainer == null
      ? false
      : widgetType === RoomWidgetEnum.CHAT_INPUT_WIDGET
        ? (widgetContainer.addChild(windowModel), true)
        : ((windowModel.x = 0),
          (windowModel.y = 0),
          widgetContainer.addChild(windowModel),
          (widgetContainer.width = windowModel.width),
          (widgetContainer.height = windowModel.height),
          true);
  }
  removeWidgetWindow(widgetType, windowModel) {
    let widgetContainer = this.getWidgetContainer(widgetType, windowModel);
    if (widgetContainer != null && windowModel != null) {
      widgetContainer.removeChild(windowModel);
    }
  }
  addRoomView(windowModel) {
    if (windowModel == null || this._layoutContainer == null) return false;
    let roomViewContainer = this._layoutContainer.getChildByTag(DesktopLayoutManager.ROOM_VIEW);
    return roomViewContainer == null ? false : (roomViewContainer.addChild(windowModel), true);
  }
  get roomViewRect() {
    if (this._layoutContainer == null) return null;
    let roomViewContainer = this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_VIEW);
    if (roomViewContainer == null) return null;
    let rectangle = roomViewContainer.rectangle;
    return rectangle == null ? null : (rectangle.offset(this._layoutContainer.x, this._layoutContainer.y), rectangle);
  }
  getRoomView() {
    if (this._layoutContainer == null) return null;
    let roomViewContainer = this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_VIEW);
    return roomViewContainer != null && roomViewContainer.numChildren > 0 ? roomViewContainer.getChildAt(0) : null;
  }
  getChatContainer() {
    return this._layoutContainer == null
      ? null
      : this._layoutContainer.findChildByTag(DesktopLayoutManager.ROOM_NEW_CHAT);
  }
};
