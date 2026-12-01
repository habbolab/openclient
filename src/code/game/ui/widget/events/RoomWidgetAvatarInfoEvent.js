var RoomWidgetAvatarInfoEvent = class RoomWidgetAvatarInfoEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(RoomWidgetAvatarInfoEvent.AVATAR_INFO, d, c);
    this.userId = t;
    this.userName = r;
    this.userType = a;
    this.roomIndex = s;
    this.allowNameChange = o;
  }
  static {
    __name(this, "RoomWidgetAvatarInfoEvent");
  }
  static AVATAR_INFO = "RWAIE_AVATAR_INFO";
};
