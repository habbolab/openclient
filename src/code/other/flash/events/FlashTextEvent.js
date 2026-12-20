var FlashTextEvent = class extends FlashEvent {
  constructor(type = "", bubbles = false, cancelable = false, text = "") {
    super(type, bubbles, cancelable);
    this.text = text;
  }
  static {
    __name(this, "FlashTextEvent");
  }
  static TEXT_INPUT = "textInput";
  static LINK = "link";
};
