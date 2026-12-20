var RoomWidgetChooserContentEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, isAnyRoomController = false, s = false, o = false) {
    super(t, s, o);
    this.isAnyRoomController = isAnyRoomController;
    this._items = r.slice();
  }
  static {
    __name(this, "RoomWidgetChooserContentEvent");
  }
  static FURNI_CHOOSER_CONTENT = "RWCCE_FURNI_CHOOSER_CONTENT";
  static FURNI_CHOOSER_CONTENT_ADD = "RWCCE_FURNI_CHOOSER_CONTENT_ADD";
  static USER_CHOOSER_CONTENT = "RWCCE_USER_CHOOSER_CONTENT";
  _items;
  get items() {
    return this._items;
  }
};
