var gameIncomingMessagesDefineProperty = Object.defineProperty;
var gameIncomingMessagesSetName = __name(
  (target, value) => gameIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
  "__name",
);
var GameIncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(gameManager) {
    this._gameManager = gameManager;
    let communication = this._gameManager?.communication;
    communication?.addHabboConnectionMessageEvent(new InfoHotelClosingMessageEvent(this.onHotelClosed));
    communication?.addHabboConnectionMessageEvent(new InfoHotelClosedMessageEvent(this.onHotelClosed));
    communication?.addHabboConnectionMessageEvent(new MaintenanceStatusMessageEvent(this.onHotelClosed));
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
  onHotelClosed = gameIncomingMessagesSetName((event) => {
    if (this._gameManager != null) {
      this._gameManager.hotelClosed = true;
    }
  }, "onHotelClosed");
};
