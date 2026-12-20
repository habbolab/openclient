var RoomWidgetAvatarInfoEvent = class RoomWidgetAvatarInfoEvent extends RoomWidgetUpdateEvent {
  constructor(userId, userName, userType, roomIndex, allowNameChange, d = false, c = false) {
    super(RoomWidgetAvatarInfoEvent.AVATAR_INFO, d, c);
    this.userId = userId;
    this.userName = userName;
    this.userType = userType;
    this.roomIndex = roomIndex;
    this.allowNameChange = allowNameChange;
  }
  static {
    __name(this, "RoomWidgetAvatarInfoEvent");
  }
  static AVATAR_INFO = "RWAIE_AVATAR_INFO";
};
