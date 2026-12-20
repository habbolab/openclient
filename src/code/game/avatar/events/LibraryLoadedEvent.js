var LibraryLoadedEvent = class extends FlashEvent {
  static {
    __name(this, "LibraryLoadedEvent");
  }
  _libName;
  constructor(type, libName) {
    super(type);
    this._libName = libName;
  }
  get library() {
    return this._libName;
  }
};
