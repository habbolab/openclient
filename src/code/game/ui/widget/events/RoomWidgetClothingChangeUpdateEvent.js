var RoomWidgetClothingChangeUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, objectId = 0, objectCategory = 0, roomId = 0, o = false, d = false) {
    super(t, o, d);
    this.objectId = objectId;
    this.objectCategory = objectCategory;
    this.roomId = roomId;
  }
  static {
    __name(this, "RoomWidgetClothingChangeUpdateEvent");
  }
  static SHOW_CLOTHING_EDITOR = "RWCCUE_SHOW_CLOTHING_EDITOR";
  static SHOW_GENDER_SELECTION = "RWCCUE_SHOW_GENDER_SELECTION";
};
