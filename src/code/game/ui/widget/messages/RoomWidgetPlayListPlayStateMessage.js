var RoomWidgetPlayListPlayStateMessage = class extends RoomWidgetMessage {
  constructor(t, r, a = -1) {
    super(t);
    this.furniId = r;
    this.position = a;
  }
  static {
    __name(this, "RoomWidgetPlayListPlayStateMessage");
  }
  static TOGGLE_PLAY_PAUSE = "RWPLPS_TOGGLE_PLAY_PAUSE";
};
