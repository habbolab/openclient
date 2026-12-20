var SoundFileLoader = class extends BinaryFileLoader {
  static {
    __name(this, "SoundFileLoader");
  }
  constructor(type, urlRequest = null, id = -1) {
    super(type, urlRequest, id);
  }
  get content() {
    return this.bytes;
  }
  get bytes() {
    return super.bytes;
  }
};
