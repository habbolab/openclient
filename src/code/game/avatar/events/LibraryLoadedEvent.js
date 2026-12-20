var LibraryLoadedEvent = class extends FlashEvent {
  static {
    __name(this, "LibraryLoadedEvent");
  }
  _libName;
  constructor(e, libName) {
    super(e);
    this._libName = libName;
  }
  get library() {
    return this._libName;
  }
};
