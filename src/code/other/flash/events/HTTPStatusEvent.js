var HTTPStatusEvent = class extends FlashEvent {
  constructor(type = "", bubbles = false, cancelable = false, status = 0) {
    super(type, bubbles, cancelable);
    this.status = status;
  }
  static {
    __name(this, "HTTPStatusEvent");
  }
  static HTTP_STATUS = "httpStatus";
};
