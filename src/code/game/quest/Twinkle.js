var Twinkle = class Twinkle {
  constructor(twinkleImages, startDelayInMsecs) {
    this._twinkleImages = twinkleImages;
    this._startDelayInMsecs = startDelayInMsecs;
  }
  static {
    __name(this, "Twinkle");
  }
  static FRAME_DURATION_IN_MSECS = 100;
  static FRAME_SEQUENCE = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  static FRAME_NOT_STARTED = -1;
  static FRAME_FINISHED = -2;
  static RANDOM_POSITION_RANGE = new FlashPoint(44, 44);
  _position = null;
  dispose() {
    this._twinkleImages = null;
    this._position = null;
  }
  get disposed() {
    return this._twinkleImages == null;
  }
  onAnimationStart() {
    this._position = new FlashPoint(
      Math.round(Math.random() * Twinkle.RANDOM_POSITION_RANGE.x),
      Math.round(Math.random() * Twinkle.RANDOM_POSITION_RANGE.y),
    );
  }
  getPosition(elapsedMsecs) {
    return this._position ?? new FlashPoint();
  }
  isFinished(elapsedMsecs) {
    return this.getFrame(elapsedMsecs) === Twinkle.FRAME_FINISHED;
  }
  getBitmap(elapsedMsecs) {
    let frame = this.getFrame(elapsedMsecs);
    return frame >= 0 ? (this._twinkleImages?.getImage(Twinkle.FRAME_SEQUENCE[frame]) ?? null) : null;
  }
  getFrame(elapsedMsecs) {
    let msecsSinceStart = elapsedMsecs - this._startDelayInMsecs;
    if (msecsSinceStart < 0) return Twinkle.FRAME_NOT_STARTED;
    let frameIndex = Math.floor(msecsSinceStart / Twinkle.FRAME_DURATION_IN_MSECS);
    return frameIndex >= Twinkle.FRAME_SEQUENCE.length ? Twinkle.FRAME_FINISHED : frameIndex;
  }
};
