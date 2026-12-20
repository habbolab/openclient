var SpamWallPostItFurniWidget = class extends StickieFurniWidget {
  static {
    __name(this, "SpamWallPostItFurniWidget");
  }
  _location = "";
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection);
    this._windowName = "spamwall_postit_container";
  }
  dispose() {
    this._objectId = -1;
    this._location = "";
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    eventDispatcher?.addEventListener?.(RoomWidgetSpamWallPostItEditEvent.OPEN_EDITOR, this.onEditPostItRequest);
    super.registerUpdateEvents(eventDispatcher);
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(RoomWidgetSpamWallPostItEditEvent.OPEN_EDITOR, this.onEditPostItRequest);
  }
  onObjectUpdate(roomWidgetStickieDataUpdateEvent) {}
  sendUpdate() {
    if (this._objectId !== -1) {
      this.storeTextFromField();
      this.messageListener?.processWidgetMessage(
        new RoomWidgetSpamWallPostItFinishEditingMessage(
          RoomWidgetSpamWallPostItFinishEditingMessage.SEND_POSTIT_DATA,
          this._objectId,
          this._location,
          this._text,
          this._colorHex,
        ),
      );
      this.hideInterface(false);
    }
  }
  sendSetColor(color) {
    this.storeTextFromField();
    let colorHex = color.toString(16).toUpperCase();
    if (colorHex.length > 6) {
      colorHex = colorHex.slice(colorHex.length - 6);
    }
    if (colorHex !== this._colorHex) {
      this._colorHex = colorHex;
      this.showInterface();
    }
  }
  sendDelete() {
    this.hideInterface(false);
  }
  onEditPostItRequest = __name((roomWidgetSpamWallPostItEditEvent) => {
    this.hideInterface(false);
    this._objectId = roomWidgetSpamWallPostItEditEvent.objectId;
    this._location = roomWidgetSpamWallPostItEditEvent.location;
    this._objectType = roomWidgetSpamWallPostItEditEvent.objectType;
    this._text = "";
    this._colorHex = "FFFF33";
    this._controller = true;
    this.showInterface();
  }, "onEditPostItRequest");
};
