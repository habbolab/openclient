var RoomEngineRoomAdEvent = class extends RoomEngineObjectEvent {
  static {
    __name(this, "RoomEngineRoomAdEvent");
  }
  static FURNI_CLICK = "RERAE_FURNI_CLICK";
  static FURNI_DOUBLE_CLICK = "RERAE_FURNI_DOUBLE_CLICK";
  static TOOLTIP_SHOW = "RERAE_TOOLTIP_SHOW";
  static TOOLTIP_HIDE = "RERAE_TOOLTIP_HIDE";
  constructor(e, t, r, a, s = false, o = false) {
    super(e, t, r, a, s, o);
  }
};
