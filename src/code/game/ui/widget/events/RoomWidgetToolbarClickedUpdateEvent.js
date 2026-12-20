var RoomWidgetToolbarClickedUpdateEvent = class RoomWidgetToolbarClickedUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(iconType, active = false, bubbles = false, cancelable = false) {
    super(RoomWidgetToolbarClickedUpdateEvent.REQUEST_ME_MENU_TOOLBAR_CLICKED_EVENT, bubbles, cancelable);
    this._iconType = iconType;
    this.active = active;
  }
  static {
    __name(this, "RoomWidgetToolbarClickedUpdateEvent");
  }
  static ICON_TYPE_ME_MENU = "ICON_TYPE_ME_MENU";
  static ICON_TYPE_ROOM_INFO = "ICON_TYPE_ROOM_INFO";
  static REQUEST_ME_MENU_TOOLBAR_CLICKED_EVENT = "RWUE_REQUEST_ME_MENU_TOOLBAR_CLICKED";
};
