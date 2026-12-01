var LibraryLoadedEvent = class extends FlashEvent {
  static {
    __name(this, "LibraryLoadedEvent");
  }
  _libName;
  constructor(e, t) {
    super(e);
    this._libName = t;
  }
  get library() {
    return this._libName;
  }
};
