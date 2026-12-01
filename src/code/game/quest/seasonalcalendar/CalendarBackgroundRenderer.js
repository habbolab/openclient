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
  initializeImageChain(e) {
    this._images = e;
  }
  getSlice(e, t) {
    if (this._disposed || this._images == null || this._images.length === 0) return new BitmapData(1, 1);
    let r = new BitmapData(t, this._images[0].height, false, 0);
    let a = 0;
    for (; a < t;) {
      let s = e + a;
      let o = this.getImageIndexForOffset(s);
      if (o < 0) {
        a += -e;
        if (e >= 0) return new BitmapData(1, 1);
        continue;
      }
      let d = this._images[o];
      let c = this.getRelativeXForOffset(s);
      if (d.width > c + t - a) {
        r.copyPixels(d, new FlashRectangle(c, 0, t - a, d.height), new FlashPoint(a, 0));
        a = t;
      } else {
        r.copyPixels(d, new FlashRectangle(c, 0, d.width - c, d.height), new FlashPoint(a, 0));
        a += d.width - c;
      }
    }
    return r;
  }
  getImageIndexForOffset(e) {
    let t = 0;
    for (let r = 0; r < (this._images?.length ?? 0); r++) {
      let a = this._images?.[r];
      if (a != null) {
        if (t <= e && e < t + a.width) return r;
        t += a.width;
      }
    }
    return -1;
  }
  getRelativeXForOffset(e) {
    let t = 0;
    for (let r = 0; r < (this._images?.length ?? 0); r++) {
      let a = this._images?.[r];
      if (a != null) {
        if (t <= e && e < t + a.width) return e - t;
        t += a.width;
      }
    }
    return -1;
  }
};
