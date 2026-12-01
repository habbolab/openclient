var ImageLoaderEvent = class extends FlashEvent {
  constructor(t, r, a) {
    super(t, false, false);
    this.loader = r;
    this.url = a;
  }
  static {
    __name(this, "ImageLoaderEvent");
  }
};
