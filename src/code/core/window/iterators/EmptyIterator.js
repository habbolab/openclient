var EmptyIterator = class EmptyIterator extends FlashProxy {
  static {
    __name(this, "EmptyIterator");
  }
  static INSTANCE = new EmptyIterator();
  get length() {
    return 0;
  }
  indexOf(item) {
    return -1;
  }
  getProperty(index) {
    return null;
  }
  setProperty(index, value) {}
  nextNameIndex(index) {
    return 0;
  }
  nextValue(index) {
    return null;
  }
};
