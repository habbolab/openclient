var FriendFurniConfirmWidgetHandler = class {
  static {
    __name(this, "FriendFurniConfirmWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  _connection = null;
  _startConfirmationEvent = null;
  _otherLockConfirmedEvent = null;
  _cancelLockEvent = null;
  get disposed() {
    return this._disposed;
  }
  set container(container) {
    this._container = container;
  }
  set widget(widget) {
    this._widget = widget;
  }
  dispose() {
    if (!this._disposed) {
      this.removeMessageEvents();
      this._widget = null;
      this._container = null;
      this._disposed = true;
    }
  }
  set connection(connection) {
    this.removeMessageEvents();
    this._connection = connection;
    if (this._connection != null) {
      this._startConfirmationEvent = new FriendFurniStartConfirmationMessageEvent(this.onStartConfirmation);
      this._otherLockConfirmedEvent = new FriendFurniOtherLockConfirmedMessageEvent(this.onOtherLockConfirmed);
      this._cancelLockEvent = new FriendFurniCancelLockMessageEvent(this.onCancelLock);
      this._connection.addMessageEvent(this._startConfirmationEvent);
      this._connection.addMessageEvent(this._otherLockConfirmedEvent);
      this._connection.addMessageEvent(this._cancelLockEvent);
    }
  }
  sendLockConfirm(stuffId, confirmed) {
    this._connection?.send(new FriendFurniConfirmLockMessageComposer(stuffId, confirmed));
  }
  get type() {
    return "";
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  update() {}
  onStartConfirmation = __name((event) => {
    let parser = event.getParser();
    this._widget?.open(parser.stuffId, parser.isOwner);
  }, "onStartConfirmation");
  onOtherLockConfirmed = __name((event) => {
    this._widget?.otherConfirmed(event.getParser().stuffId);
  }, "onOtherLockConfirmed");
  onCancelLock = __name((event) => {
    this._widget?.close(event.getParser().stuffId);
  }, "onCancelLock");
  removeMessageEvents() {
    if (this._connection != null) {
      if (this._startConfirmationEvent != null) {
        this._connection.removeMessageEvent(this._startConfirmationEvent);
      }
      if (this._otherLockConfirmedEvent != null) {
        this._connection.removeMessageEvent(this._otherLockConfirmedEvent);
      }
      if (this._cancelLockEvent != null) {
        this._connection.removeMessageEvent(this._cancelLockEvent);
      }
    }
    this._startConfirmationEvent = null;
    this._otherLockConfirmedEvent = null;
    this._cancelLockEvent = null;
    this._connection = null;
  }
};
