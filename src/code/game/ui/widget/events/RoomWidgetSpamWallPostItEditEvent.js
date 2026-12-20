var RoomWidgetSpamWallPostItEditEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, objectId, location, objectType, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.objectId = objectId;
    this.location = location;
    this.objectType = objectType;
  }
  static {
    __name(this, "RoomWidgetSpamWallPostItEditEvent");
  }
  static OPEN_EDITOR = "RWSWPUE_OPEN_EDITOR";
};
