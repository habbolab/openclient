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
  set container(e) {
    this._container = e;
  }
  set widget(e) {
    this._widget = e;
  }
  dispose() {
    if (!this._disposed) {
      this.removeMessageEvents();
      this._widget = null;
      this._container = null;
      this._disposed = true;
    }
  }
  set connection(e) {
    this.removeMessageEvents();
    this._connection = e;
    if (this._connection != null) {
      this._startConfirmationEvent = new FriendFurniStartConfirmationMessageEvent(this.onStartConfirmation);
      this._otherLockConfirmedEvent = new FriendFurniOtherLockConfirmedMessageEvent(this.onOtherLockConfirmed);
      this._cancelLockEvent = new FriendFurniCancelLockMessageEvent(this.onCancelLock);
      this._connection.addMessageEvent(this._startConfirmationEvent);
      this._connection.addMessageEvent(this._otherLockConfirmedEvent);
      this._connection.addMessageEvent(this._cancelLockEvent);
    }
  }
  sendLockConfirm(e, t) {
    this._connection?.send(new FriendFurniConfirmLockMessageComposer(e, t));
  }
  get type() {
    return "";
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  update() {}
  onStartConfirmation = __name((e) => {
    let t = e.getParser();
    this._widget?.open(t.stuffId, t.isOwner);
  }, "onStartConfirmation");
  onOtherLockConfirmed = __name((e) => {
    this._widget?.otherConfirmed(e.getParser().stuffId);
  }, "onOtherLockConfirmed");
  onCancelLock = __name((e) => {
    this._widget?.close(e.getParser().stuffId);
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
