var EmptyIterator = class EmptyIterator extends FlashProxy {
  static {
    __name(this, "EmptyIterator");
  }
  static INSTANCE = new EmptyIterator();
  get length() {
    return 0;
  }
  indexOf(e) {
    return -1;
  }
  getProperty(e) {
    return null;
  }
  setProperty(e, t) {}
  nextNameIndex(e) {
    return 0;
  }
  nextValue(e) {
    return null;
  }
};
