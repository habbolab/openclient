var RoomWidgetToolbarClickedUpdateEvent = class RoomWidgetToolbarClickedUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r = false, a = false, s = false) {
    super(RoomWidgetToolbarClickedUpdateEvent.REQUEST_ME_MENU_TOOLBAR_CLICKED_EVENT, a, s);
    this._iconType = t;
    this.active = r;
  }
  static {
    __name(this, "RoomWidgetToolbarClickedUpdateEvent");
  }
  static ICON_TYPE_ME_MENU = "ICON_TYPE_ME_MENU";
  static ICON_TYPE_ROOM_INFO = "ICON_TYPE_ROOM_INFO";
  static REQUEST_ME_MENU_TOOLBAR_CLICKED_EVENT = "RWUE_REQUEST_ME_MENU_TOOLBAR_CLICKED";
};
