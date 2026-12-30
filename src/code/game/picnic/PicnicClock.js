var picnicEndTime = timezoneStops[timezoneStops.length - 1].start + 6e4;
var resyncIntervalMs = 10 * 6e4;
var retryIntervalMs = 15e3;
var PicnicClock = class {
  constructor(communication, animationTimeMs = () => performance.now()) {
    this._communication = communication;
    this._animationTimeMs = animationTimeMs;
    communication.addHabboConnectionMessageEvent(this._event);
  }
  static {
    __name(this, "PicnicClock");
  }
  _event = new SecondsUntilMessageEvent((event) => this.onTime(event));
  _purchasePending = null;
  _probeCount = 0;
  _offset = null;
  _lastTime = 0;
  _nextRequestAt = 0;
  _isFinished = false;
  now() {
    if (this._isFinished) return null;
    let animationTime = this._animationTimeMs();
    return this._offset != null && animationTime + this._offset >= picnicEndTime
      ? (this.dispose(), null)
      : (animationTime >= this._nextRequestAt && this.request(animationTime),
        this._offset == null
          ? null
          : ((this._lastTime = Math.max(this._lastTime, Math.floor(animationTime + this._offset))), this._lastTime));
  }
  resume() {
    this._purchasePending = null;
    this._nextRequestAt = 0;
  }
  request(animationTime) {
    let targetMs = Date.UTC(2027, 0, 2, 0, this._probeCount++ % 60);
    let target = new Date(targetMs).toISOString().slice(0, 16).replace("T", " ");
    this._purchasePending = { target, targetMs, sent: animationTime };
    this._nextRequestAt = animationTime + retryIntervalMs;
    this._communication.connection?.send(new GetSecondsUntilMessageComposer(target));
  }
  onTime(event) {
    let purchasePending = this._purchasePending;
    if (!purchasePending) return;
    let { timeStr: parser, secondsUntil: parser2 } = event.getParser();
    if (parser !== purchasePending.target) return;
    this._purchasePending = null;
    let receivedAt = this._animationTimeMs();
    if (receivedAt - purchasePending.sent > 5e3 || !Number.isInteger(parser2) || parser2 < 0) return;
    let serverTargetTime = purchasePending.targetMs - parser2 * 1e3;
    if (serverTargetTime >= picnicEndTime) {
      this.dispose();
      return;
    }
    let clockOffset = serverTargetTime - (purchasePending.sent + receivedAt) / 2;
    if (this._offset == null || Math.abs(clockOffset - this._offset) > 1e3) {
      this._offset = clockOffset;
    }
    this._nextRequestAt = receivedAt + resyncIntervalMs;
  }
  dispose() {
    if (!this._isFinished) {
      this._isFinished = true;
      this._purchasePending = null;
      this._offset = null;
      this._communication.removeHabboConnectionMessageEvent(this._event);
    }
  }
};
