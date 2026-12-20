var FrankRecyclerEmotion = class FrankRecyclerEmotion {
  constructor(bitmap_) {
    this._bitmap_ = bitmap_;
    if (this._bitmap_ == null) {
      this._velocityY = 0;
      return;
    }
    if (FrankRecyclerEmotion._bitmapPool.length > 0) {
      this._bitmap_ = FrankRecyclerEmotion._bitmapPool.pop() ?? this._bitmap_;
    }
    let assetUris = ["franks_emotions_blush", "franks_emotions_heart"];
    let assetUri = assetUris[Math.floor(Math.random() * assetUris.length)] ?? assetUris[0];
    this._bitmap_.assetUri = assetUri;
    this._bitmap_.x += Math.floor(Math.random() * 70) - 20;
    this._velocityY = -(Math.random() * 80 + 30);
    this._bitmap_.blend = 0;
  }
  static {
    __name(this, "FrankRecyclerEmotion");
  }
  static _bitmapPool = [];
  _timer = null;
  _startTime = 0;
  _initialY = 0;
  _velocityY;
  static createFromTemplate(template) {
    if (template == null) return new FrankRecyclerEmotion(null);
    let bitmap = null;
    if (FrankRecyclerEmotion._bitmapPool.length > 0) {
      bitmap = FrankRecyclerEmotion._bitmapPool.pop() ?? null;
      if (bitmap != null) {
        bitmap.y = template.y;
      }
    }
    if (bitmap == null) {
      bitmap = template.clone();
    }
    return new FrankRecyclerEmotion(bitmap);
  }
  start(container) {
    if (!(this._bitmap_ == null || container == null)) {
      container.addChild(this._bitmap_);
      this._startTime = Date.now();
      this._initialY = this._bitmap_.y;
      this._timer = new Timer(1e3 / 60);
      this._timer.addEventListener(TimerEvent.TIMER, this.onTick);
      this._timer.start();
    }
  }
  onTick = __name((event) => {
    if (this._bitmap_ == null) {
      this.stop();
      return;
    }
    if (this._bitmap_.disposed) {
      this.stop();
      this._bitmap_ = null;
      return;
    }
    let elapsedSeconds = (Date.now() - this._startTime) / 1e3;
    let targetBlend = Math.min(1, elapsedSeconds * 1.25);
    if (targetBlend > this._bitmap_.blend + 0.1 || (this._bitmap_.blend < 1 && targetBlend === 1)) {
      this._bitmap_.blend = targetBlend;
    }
    this._bitmap_.y = this._initialY + this._velocityY * elapsedSeconds;
    if (this._bitmap_.y >= -50) return;
    let bitmap_ = this._bitmap_;
    this.stop();
    if (bitmap_.parent != null) {
      bitmap_.parent.removeChild(bitmap_);
    }
    FrankRecyclerEmotion._bitmapPool.push(bitmap_);
  }, "onTick");
  stop() {
    if (this._timer != null) {
      this._timer.stop();
      this._timer.removeEventListener(TimerEvent.TIMER, this.onTick);
      this._timer = null;
    }
  }
};
