var RoomWidgetAvatarInfoEvent = class RoomWidgetAvatarInfoEvent extends RoomWidgetUpdateEvent {
  constructor(userId, userName, userType, roomIndex, allowNameChange, bubbles = false, cancelable = false) {
    super(RoomWidgetAvatarInfoEvent.AVATAR_INFO, bubbles, cancelable);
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
