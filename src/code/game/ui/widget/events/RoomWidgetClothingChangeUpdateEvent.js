var RoomWidgetClothingChangeUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, objectId = 0, objectCategory = 0, roomId = 0, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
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
