var SnowWarAnimatedWindowElement = class {
  constructor(e, t, r, a, s = 100, o = false) {
    this._chestBasedItemSample = t;
    for (let d = 1; d <= a; d++)
      this._frames.push(e.getAssetByName(`${r}${d}`)?.content ?? new BitmapData(1, 1, true, 0));
    if (o)
      for (let d = a - 1; d > 1; d--)
        this._frames.push(e.getAssetByName(`${r}${d}`)?.content ?? new BitmapData(1, 1, true, 0));
    this.update();
    this._timer = new Timer(s);
    this._timer.addEventListener(TimerEvent.TIMER, this.onTimer);
    this._timer.start();
  }
  static {
    __name(this, "SnowWarAnimatedWindowElement");
  }
  _frames = [];
  _currentFrame = 0;
  _timer;
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      this._timer?.removeEventListener(TimerEvent.TIMER, this.onTimer);
      this._timer?.stop();
      this._timer = null;
      if (this._chestBasedItemSample?.bitmap != null) {
        this._chestBasedItemSample.bitmap.fillRect(this._chestBasedItemSample.bitmap.rect, 0);
        this._chestBasedItemSample.invalidate();
      }
      this._chestBasedItemSample = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  onTimer = __name((e) => {
    this.update();
  }, "onTimer");
  update() {
    if (this._chestBasedItemSample == null || this._frames.length === 0) return;
    this._currentFrame = (this._currentFrame + 1) % this._frames.length;
    let e = this._frames[this._currentFrame];
    this._chestBasedItemSample.bitmap ??= new BitmapData(
      this._chestBasedItemSample.width,
      this._chestBasedItemSample.height,
      true,
      0,
    );
    this._chestBasedItemSample.bitmap.fillRect(this._chestBasedItemSample.bitmap.rect, 0);
    this._chestBasedItemSample.bitmap.copyPixels(
      e,
      e.rect,
      new FlashPoint(
        (this._chestBasedItemSample.width - e.width) / 2,
        (this._chestBasedItemSample.height - e.height) / 2,
      ),
      null,
      null,
      false,
    );
    this._chestBasedItemSample.invalidate();
  }
};
