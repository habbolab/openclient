var RoomWidgetLoadingBarUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetLoadingBarUpdateEvent");
  }
  static HIDE = "RWLBUW_HIDE_LOADING_BAR";
  static SHOW = "RWLBUE_SHOW_LOADING_BAR";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
