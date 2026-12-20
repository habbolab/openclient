var ArgumentError = class extends Error {
  static {
    __name(this, "ArgumentError");
  }
  constructor(message = "") {
    super(message);
    this.name = "ArgumentError";
  }
  get errorID() {
    return 0;
  }
};
