var SoundFileLoader = class extends BinaryFileLoader {
  static {
    __name(this, "SoundFileLoader");
  }
  constructor(e, t = null, r = -1) {
    super(e, t, r);
  }
  get content() {
    return this.bytes;
  }
  get bytes() {
    return super.bytes;
  }
};
