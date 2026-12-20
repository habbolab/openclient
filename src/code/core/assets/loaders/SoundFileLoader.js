var SoundFileLoader = class extends BinaryFileLoader {
  static {
    __name(this, "SoundFileLoader");
  }
  constructor(e, urlRequest = null, r = -1) {
    super(e, urlRequest, r);
  }
  get content() {
    return this.bytes;
  }
  get bytes() {
    return super.bytes;
  }
};
