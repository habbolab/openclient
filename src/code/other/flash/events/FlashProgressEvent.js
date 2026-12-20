var FlashProgressEvent = class extends FlashEvent {
  constructor(type = "", bubbles = false, cancelable = false, bytesLoaded = 0, bytesTotal = 0) {
    super(type, bubbles, cancelable);
    this.bytesLoaded = bytesLoaded;
    this.bytesTotal = bytesTotal;
  }
  static {
    __name(this, "FlashProgressEvent");
  }
  static SOCKET_DATA = "socketData";
  static PROGRESS = "progress";
};
