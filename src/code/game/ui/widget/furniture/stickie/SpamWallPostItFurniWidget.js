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
  sendSetColor(e) {
    this.storeTextFromField();
    let t = e.toString(16).toUpperCase();
    if (t.length > 6) {
      t = t.slice(t.length - 6);
    }
    if (t !== this._colorHex) {
      this._colorHex = t;
      this.showInterface();
    }
  }
  sendDelete() {
    this.hideInterface(false);
  }
  onEditPostItRequest = __name((e) => {
    this.hideInterface(false);
    this._objectId = e.objectId;
    this._location = e.location;
    this._objectType = e.objectType;
    this._text = "";
    this._colorHex = "FFFF33";
    this._controller = true;
    this.showInterface();
  }, "onEditPostItRequest");
};
