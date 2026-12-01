var gameIncomingMessagesDefineProperty = Object.defineProperty;
var gameIncomingMessagesSetName = __name(
  (i, e) => gameIncomingMessagesDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
var GameIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(e) {
    this._gameManager = e;
    let t = this._gameManager?.communication;
    t?.addHabboConnectionMessageEvent(new InfoHotelClosingMessageEvent(this.onHotelClosed));
    t?.addHabboConnectionMessageEvent(new InfoHotelClosedMessageEvent(this.onHotelClosed));
    t?.addHabboConnectionMessageEvent(new MaintenanceStatusMessageEvent(this.onHotelClosed));
  }
  static {
    gameIncomingMessagesSetName(this, "IncomingMessages");
  }
  _previewerDisposed = false;
  dispose() {
    this._gameManager = null;
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  onHotelClosed = gameIncomingMessagesSetName((e) => {
    if (this._gameManager != null) {
      this._gameManager.hotelClosed = true;
    }
  }, "onHotelClosed");
};
