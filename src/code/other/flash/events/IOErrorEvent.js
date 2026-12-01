var IOErrorEvent = class extends FlashErrorEvent {
  static {
    __name(this, "IOErrorEvent");
  }
  static IO_ERROR = "ioError";
  static DISK_ERROR = "diskError";
  static NETWORK_ERROR = "networkError";
  static VERIFY_ERROR = "verifyError";
};
