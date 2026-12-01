var RoomWidgetClothingChangeUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r = 0, a = 0, s = 0, o = false, d = false) {
    super(t, o, d);
    this.objectId = r;
    this.objectCategory = a;
    this.roomId = s;
  }
  static {
    __name(this, "RoomWidgetClothingChangeUpdateEvent");
  }
  static SHOW_CLOTHING_EDITOR = "RWCCUE_SHOW_CLOTHING_EDITOR";
  static SHOW_GENDER_SELECTION = "RWCCUE_SHOW_GENDER_SELECTION";
};
