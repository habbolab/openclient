var FlashTextEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, text = "") {
    super(t, r, a);
    this.text = text;
  }
  static {
    __name(this, "FlashTextEvent");
  }
  static TEXT_INPUT = "textInput";
  static LINK = "link";
};
