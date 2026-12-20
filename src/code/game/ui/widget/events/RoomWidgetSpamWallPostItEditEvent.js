var RoomWidgetSpamWallPostItEditEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, objectId, location, objectType, o = false, d = false) {
    super(t, o, d);
    this.objectId = objectId;
    this.location = location;
    this.objectType = objectType;
  }
  static {
    __name(this, "RoomWidgetSpamWallPostItEditEvent");
  }
  static OPEN_EDITOR = "RWSWPUE_OPEN_EDITOR";
};
