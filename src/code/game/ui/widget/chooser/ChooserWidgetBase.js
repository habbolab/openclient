var ChooserWidgetBase = class extends RoomWidgetBase {
  static {
    __name(this, "ChooserWidgetBase");
  }
  itemHoverCallback = null;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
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
