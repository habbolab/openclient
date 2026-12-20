var GenericEventQueue = class {
  static {
    __name(this, "GenericEventQueue");
  }
  _disposed = false;
  _eventDispatcher;
  _eventArray = [];
  _index = 0;
  _end = true;
  constructor(eventDispatcher) {
    this._eventDispatcher = eventDispatcher;
  }
  get length() {
    return this._eventArray.length;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._eventDispatcher = null;
      if (this._eventArray.length > 0) {
        this._eventArray.splice(0, this._eventArray.length);
      }
      this._disposed = true;
    }
  }
  begin() {
    if (!this._end) {
      this.flush();
    }
    this._index = 0;
    this._end = false;
  }
  next() {
    let event = null;
    if (this._index < this._eventArray.length) {
      event = this._eventArray[this._index] ?? null;
      this._index++;
    }
    return event;
  }
  remove() {
    this._eventArray.splice(this._index - 1, 1);
    if (this._index > 0) {
      this._index--;
    }
  }
  end() {
    this._index = 0;
    this._end = true;
  }
  flush() {
    this._eventArray.splice(0, this._eventArray.length);
    this._index = 0;
  }
  eventListener(event) {
    this._eventArray.push(event);
  }
};
