var FlashProgressEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, bytesLoaded = 0, bytesTotal = 0) {
    super(t, r, a);
    this.bytesLoaded = bytesLoaded;
    this.bytesTotal = bytesTotal;
  }
  static {
    __name(this, "FlashProgressEvent");
  }
  static SOCKET_DATA = "socketData";
  static PROGRESS = "progress";
};
