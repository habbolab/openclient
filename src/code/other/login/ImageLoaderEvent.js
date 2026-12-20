var ImageLoaderEvent = class extends FlashEvent {
  constructor(t, loader, url) {
    super(t, false, false);
    this.loader = loader;
    this.url = url;
  }
  static {
    __name(this, "ImageLoaderEvent");
  }
};
