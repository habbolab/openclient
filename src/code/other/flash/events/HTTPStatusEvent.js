var HTTPStatusEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, s = 0) {
    super(t, r, a);
    this.status = s;
  }
  static {
    __name(this, "HTTPStatusEvent");
  }
  static HTTP_STATUS = "httpStatus";
};
