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
  getSlice(e, t) {
    if (this._disposed || this._images == null || this._images.length === 0) return new BitmapData(1, 1);
    let bitmapData = new BitmapData(t, this._images[0].height, false, 0);
    let a = 0;
    for (; a < t;) {
      let s = e + a;
      let imageIndexForOffset = this.getImageIndexForOffset(s);
      if (imageIndexForOffset < 0) {
        a += -e;
        if (e >= 0) return new BitmapData(1, 1);
        continue;
      }
      let d = this._images[imageIndexForOffset];
      let relativeXForOffset = this.getRelativeXForOffset(s);
      if (d.width > relativeXForOffset + t - a) {
        bitmapData.copyPixels(d, new FlashRectangle(relativeXForOffset, 0, t - a, d.height), new FlashPoint(a, 0));
        a = t;
      } else {
        bitmapData.copyPixels(
          d,
          new FlashRectangle(relativeXForOffset, 0, d.width - relativeXForOffset, d.height),
          new FlashPoint(a, 0),
        );
        a += d.width - relativeXForOffset;
      }
    }
    return bitmapData;
  }
  getImageIndexForOffset(e) {
    let t = 0;
    for (let i = 0; i < (this._images?.length ?? 0); i++) {
      let a = this._images?.[i];
      if (a != null) {
        if (t <= e && e < t + a.width) return i;
        t += a.width;
      }
    }
    return -1;
  }
  getRelativeXForOffset(e) {
    let t = 0;
    for (let i = 0; i < (this._images?.length ?? 0); i++) {
      let a = this._images?.[i];
      if (a != null) {
        if (t <= e && e < t + a.width) return e - t;
        t += a.width;
      }
    }
    return -1;
  }
};
