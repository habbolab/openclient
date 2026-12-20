var SnowWarAnimatedWindowElement = class {
  constructor(
    assetLibraryCollection,
    chestBasedItemSample,
    framePrefix,
    frameCount,
    frameDelay = 100,
    pingPong = false,
  ) {
    this._chestBasedItemSample = chestBasedItemSample;
    for (let i = 1; i <= frameCount; i++)
      this._frames.push(
        assetLibraryCollection.getAssetByName(`${framePrefix}${i}`)?.content ?? new BitmapData(1, 1, true, 0),
      );
    if (pingPong)
      for (let i = frameCount - 1; i > 1; i--)
        this._frames.push(
          assetLibraryCollection.getAssetByName(`${framePrefix}${i}`)?.content ?? new BitmapData(1, 1, true, 0),
        );
    this.update();
    this._timer = new Timer(frameDelay);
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
  onTimer = __name((event) => {
    this.update();
  }, "onTimer");
  update() {
    if (this._chestBasedItemSample == null || this._frames.length === 0) return;
    this._currentFrame = (this._currentFrame + 1) % this._frames.length;
    let frame = this._frames[this._currentFrame];
    this._chestBasedItemSample.bitmap ??= new BitmapData(
      this._chestBasedItemSample.width,
      this._chestBasedItemSample.height,
      true,
      0,
    );
    this._chestBasedItemSample.bitmap.fillRect(this._chestBasedItemSample.bitmap.rect, 0);
    this._chestBasedItemSample.bitmap.copyPixels(
      frame,
      frame.rect,
      new FlashPoint(
        (this._chestBasedItemSample.width - frame.width) / 2,
        (this._chestBasedItemSample.height - frame.height) / 2,
      ),
      null,
      null,
      false,
    );
    this._chestBasedItemSample.invalidate();
  }
};
