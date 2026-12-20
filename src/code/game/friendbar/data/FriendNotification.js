var FriendNotification = class FriendNotification {
  constructor(typeCode, message, viewOnce) {
    this.typeCode = typeCode;
    this.message = message;
    this.viewOnce = viewOnce;
  }
  static {
    __name(this, "FriendNotification");
  }
  static TYPE_MESSENGER = -1;
  static TYPE_ROOM_EVENT = 0;
  static TYPE_ACHIEVEMENT = 1;
  static TYPE_QUEST = 2;
  static TYPE_PLAYING_GAME = 3;
  static TYPE_FINISHED_GAME = 4;
  static typeCodeToString(typeCode) {
    switch (typeCode) {
      case FriendNotification.TYPE_MESSENGER:
        return "instant_message";
      case FriendNotification.TYPE_ROOM_EVENT:
        return "room_event";
      case FriendNotification.TYPE_ACHIEVEMENT:
        return "achievement";
      case FriendNotification.TYPE_QUEST:
        return "quest";
      case FriendNotification.TYPE_PLAYING_GAME:
        return "playing_game";
      case FriendNotification.TYPE_FINISHED_GAME:
        return "finished_game";
      default:
        return "unknown";
    }
  }
};
