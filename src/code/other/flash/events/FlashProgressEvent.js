var FlashProgressEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, s = 0, o = 0) {
    super(t, r, a);
    this.bytesLoaded = s;
    this.bytesTotal = o;
  }
  static {
    __name(this, "FlashProgressEvent");
  }
  static SOCKET_DATA = "socketData";
  static PROGRESS = "progress";
};
