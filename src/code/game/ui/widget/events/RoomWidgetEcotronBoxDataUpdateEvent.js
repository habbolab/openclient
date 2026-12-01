var RoomWidgetEcotronBoxDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o = false, d = null, c = false, f = false) {
    super(t, c, f);
    this.objectId = r;
    this.text = a;
    this.furniTypeName = s;
    this.controller = o;
    this.iconBitmapData = d;
  }
  static {
    __name(this, "RoomWidgetEcotronBoxDataUpdateEvent");
  }
  static CONTENTS = "RWEBDUE_CONTENTS";
  static UPDATE_PACKAGEINFO = "RWEBDUE_PACKAGEINFO";
};
