var WiredUIOption = class WiredUIOption {
  static {
    __name(this, "WiredUIOption");
  }
  constructor(id = "", text = "") {
    this.id = id;
    this.text = text;
  }
  clone() {
    return new WiredUIOption(this.id, this.text);
  }
};
