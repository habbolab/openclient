var BaseHandler = class {
  static {
    __name(this, "BaseHandler");
  }
  _sessionRoomId = 0;
  _connection;
  _messageListener;
  _disposed = false;
  constructor(connection, messageListener) {
    this._connection = connection;
    this._messageListener = messageListener;
  }
  dispose() {
    this._connection = null;
    this._messageListener = null;
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  get connection() {
    return this._connection;
  }
  get listener() {
    return this._messageListener;
  }
  dispatch(event) {
    this._messageListener?.events.dispatchEvent?.(event);
  }
};
