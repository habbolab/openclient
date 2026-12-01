var ChooserWidgetBase = class extends RoomWidgetBase {
  static {
    __name(this, "ChooserWidgetBase");
  }
  itemHoverCallback = null;
  constructor(e, t, r = null, a = null) {
    super(e, t, r, a);
  }
  dispose() {
    this.itemHoverCallback = null;
    super.dispose();
  }
  choose(e, t) {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetRoomObjectMessage(RoomWidgetRoomObjectMessage.SELECT_OBJECT, e, t),
    );
  }
};
