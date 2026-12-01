var RoomWidgetSpamWallPostItEditEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o = false, d = false) {
    super(t, o, d);
    this.objectId = r;
    this.location = a;
    this.objectType = s;
  }
  static {
    __name(this, "RoomWidgetSpamWallPostItEditEvent");
  }
  static OPEN_EDITOR = "RWSWPUE_OPEN_EDITOR";
};
