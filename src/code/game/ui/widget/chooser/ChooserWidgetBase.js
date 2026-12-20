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
  choose(objectId, category) {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetRoomObjectMessage(RoomWidgetRoomObjectMessage.SELECT_OBJECT, objectId, category),
    );
  }
};
