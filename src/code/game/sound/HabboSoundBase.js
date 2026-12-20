var HabboSoundBase = class {
  static {
    __name(this, "HabboSoundBase");
  }
  _soundChannel = null;
  _complete = false;
  _volume = 1;
  _loopCount = 0;
  _fadeOutSeconds = 0;
  _fadeInSeconds = 0;
  _soundObject = null;
  getSoundObject() {
    return this._soundObject;
  }
  getSoundChannel() {
    return this._soundChannel;
  }
  setSoundChannel(soundChannel) {
    this._soundChannel = soundChannel;
  }
  setComplete(complete) {
    this._complete = complete;
  }
  constructor(soundObject, loopCount = 0) {
    this._soundObject = soundObject;
    this._soundObject.addEventListener(FlashEvent.COMPLETE, this.onComplete);
    this._loopCount = loopCount;
  }
  dispose() {
    this.stop();
    if (this._soundObject != null) {
      this._soundObject.removeEventListener(FlashEvent.COMPLETE, this.onComplete);
    }
    this._soundChannel = null;
    this._soundObject = null;
  }
  play(startSeconds = 0) {
    return this._soundObject == null
      ? false
      : ((this._complete = false),
        (this._soundChannel = this._soundObject.play(startSeconds * 1e3, this._loopCount)),
        this.setChannelVolume(this._volume),
        true);
  }
  stop() {
    this._soundChannel?.stop();
    return true;
  }
  get volume() {
    return this._volume;
  }
  set volume(volume) {
    this._volume = volume;
    this.setChannelVolume(volume);
  }
  setChannelVolume(volume) {
    if (this._soundChannel != null) {
      this._soundChannel.soundTransform = new SoundTransform(volume);
    }
  }
  get position() {
    return this._soundChannel?.position ?? 0;
  }
  set position(position) {
    if (this._soundObject != null) {
      this._soundChannel?.stop();
      this._complete = false;
      this._soundChannel = this._soundObject.play(position, this._loopCount);
      this.setChannelVolume(this._volume);
    }
  }
  get length() {
    return this._soundObject?.length ?? 0;
  }
  get ready() {
    return this._soundObject == null ? false : !this._soundObject.isBuffering;
  }
  get finished() {
    return !this._complete;
  }
  get fadeOutSeconds() {
    return this._fadeOutSeconds;
  }
  set fadeOutSeconds(fadeOutSeconds) {
    this._fadeOutSeconds = fadeOutSeconds;
  }
  get fadeInSeconds() {
    return this._fadeInSeconds;
  }
  set fadeInSeconds(fadeInSeconds) {
    this._fadeInSeconds = fadeInSeconds;
  }
  onComplete = __name((event) => {
    this._complete = true;
  }, "onComplete");
};
