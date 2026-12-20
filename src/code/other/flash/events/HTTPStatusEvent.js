var HTTPStatusEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, status = 0) {
    super(t, r, a);
    this.status = status;
  }
  static {
    __name(this, "HTTPStatusEvent");
  }
  static HTTP_STATUS = "httpStatus";
};
