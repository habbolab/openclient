var CalendarBackgroundRenderer = class {
  static {
    __name(this, "CalendarBackgroundRenderer");
  }
  _images = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._images = null;
      this._disposed = true;
    }
  }
  initializeImageChain(images) {
    this._images = images;
  }
  getSlice(offset, width) {
    if (this._disposed || this._images == null || this._images.length === 0) return new BitmapData(1, 1);
    let bitmapData = new BitmapData(width, this._images[0].height, false, 0);
    let destX = 0;
    for (; destX < width;) {
      let sourceX = offset + destX;
      let imageIndexForOffset = this.getImageIndexForOffset(sourceX);
      if (imageIndexForOffset < 0) {
        destX += -offset;
        if (offset >= 0) return new BitmapData(1, 1);
        continue;
      }
      let image = this._images[imageIndexForOffset];
      let relativeXForOffset = this.getRelativeXForOffset(sourceX);
      if (image.width > relativeXForOffset + width - destX) {
        bitmapData.copyPixels(
          image,
          new FlashRectangle(relativeXForOffset, 0, width - destX, image.height),
          new FlashPoint(destX, 0),
        );
        destX = width;
      } else {
        bitmapData.copyPixels(
          image,
          new FlashRectangle(relativeXForOffset, 0, image.width - relativeXForOffset, image.height),
          new FlashPoint(destX, 0),
        );
        destX += image.width - relativeXForOffset;
      }
    }
    return bitmapData;
  }
  getImageIndexForOffset(offset) {
    let x = 0;
    for (let i = 0; i < (this._images?.length ?? 0); i++) {
      let image = this._images?.[i];
      if (image != null) {
        if (x <= offset && offset < x + image.width) return i;
        x += image.width;
      }
    }
    return -1;
  }
  getRelativeXForOffset(offset) {
    let x = 0;
    for (let i = 0; i < (this._images?.length ?? 0); i++) {
      let image = this._images?.[i];
      if (image != null) {
        if (x <= offset && offset < x + image.width) return offset - x;
        x += image.width;
      }
    }
    return -1;
  }
};
