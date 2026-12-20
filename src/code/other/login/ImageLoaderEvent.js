var ImageLoaderEvent = class extends FlashEvent {
  constructor(type, loader, url) {
    super(type, false, false);
    this.loader = loader;
    this.url = url;
  }
  static {
    __name(this, "ImageLoaderEvent");
  }
};
