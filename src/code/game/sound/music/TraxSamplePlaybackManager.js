var TraxSamplePlaybackManager = class TraxSamplePlaybackManager {
  constructor(soundManager, roomEngine, connection) {
    this._soundManager = soundManager;
    this._roomEngine = roomEngine;
    this._connection = connection;
    this._playSoundSampleMessageEvent = new PlaySoundSampleMessageEvent((event) => {
      if (!(event instanceof PlaySoundSampleMessageEvent)) return;
      let parser = event.getParser();
      if (parser != null) {
        this.playSample(parser.sampleId, parser.roomId);
      }
    });
    this._connection.addMessageEvent(this._playSoundSampleMessageEvent);
    this._roomEngine.events.addEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
  }
  static {
    __name(this, "TraxSamplePlaybackManager");
  }
  static DUPLICATE_SAMPLE_WINDOW_MS = 30;
  static MAX_CONCURRENT_SAMPLES = 6;
  _samplesById = new HabboMap();
  _loading = new HabboMap();
  _activeSamples = [];
  _playSoundSampleMessageEvent;
  _volume = 1;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  playSample(sampleId, roomId = -1) {
    sampleId |= 0;
    if (
      this._disposed ||
      !TraxSamplePacks.isValidSampleId(sampleId) ||
      (roomId !== -1 && roomId !== this._roomEngine.activeRoomId) ||
      !this.canPlaySample(sampleId)
    )
      return null;
    let traxSampleSound = new TraxSampleSound(sampleId, roomId, this._volume);
    this._activeSamples.push(traxSampleSound);
    let value = this._samplesById.getValue(sampleId);
    if (value != null) traxSampleSound.start(value);
    else if (!this._loading.hasKey(sampleId)) {
      let sound = new Sound();
      this._loading.add(sampleId, sound);
      sound.addEventListener(FlashEvent.COMPLETE, this.onSampleSoundLoaded);
      sound.addEventListener(IOErrorEvent.IO_ERROR, this.onSampleSoundLoadFailed);
      sound.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSampleSoundLoadFailed);
      let url =
        this._soundManager.getProperty("flash.dynamic.download.url") +
        this._soundManager.getProperty("flash.dynamic.download.samples.template");
      try {
        sound.load(new URLRequest(url.replace(/%typeid%/, String(sampleId))));
      } catch {
        this.finishSampleLoad(sound, false);
      }
    }
    return traxSampleSound;
  }
  canPlaySample(sampleId) {
    let now = getTimer() | 0;
    let activeCount = 0;
    for (let sampleSound of this._activeSamples)
      if (
        !(!sampleSound.ready || sampleSound.finished) &&
        ((sampleSound.sampleId === sampleId &&
          (now - sampleSound.playStartTime) >>> 0 <= TraxSamplePlaybackManager.DUPLICATE_SAMPLE_WINDOW_MS) ||
          ++activeCount >= TraxSamplePlaybackManager.MAX_CONCURRENT_SAMPLES)
      )
        return false;
    return true;
  }
  onSampleSoundLoaded = __name((event) => {
    if (event.target instanceof Sound) {
      this.finishSampleLoad(event.target, true);
    }
  }, "onSampleSoundLoaded");
  onSampleSoundLoadFailed = __name((event) => {
    if (event.target instanceof Sound) {
      this.finishSampleLoad(event.target, false);
    }
  }, "onSampleSoundLoadFailed");
  detach(sound) {
    sound.removeEventListener(FlashEvent.COMPLETE, this.onSampleSoundLoaded);
    sound.removeEventListener(IOErrorEvent.IO_ERROR, this.onSampleSoundLoadFailed);
    sound.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSampleSoundLoadFailed);
  }
  finishSampleLoad(sound, loaded) {
    let index = this._loading.getValues().indexOf(sound);
    if (index === -1) return;
    let key = this._loading.getKey(index);
    this.detach(sound);
    this._loading.remove(key);
    if (loaded) {
      this._samplesById.add(key, sound);
    }
    for (let sampleSound of this._activeSamples)
      if (sampleSound.sampleId === key && !sampleSound.finished && !sampleSound.ready) {
        if (
          loaded &&
          (sampleSound.roomId === -1 || sampleSound.roomId === this._roomEngine.activeRoomId) &&
          this.canPlaySample(key)
        ) {
          sampleSound.start(sound);
        } else {
          sampleSound.stop();
        }
      }
  }
  updateVolume(volume) {
    this._volume = volume;
    for (let sampleSound of this._activeSamples) sampleSound.volume = volume;
  }
  update() {
    for (let i = this._activeSamples.length - 1; i >= 0; i--) {
      let sampleSound = this._activeSamples[i];
      if (sampleSound.roomId !== -1 && sampleSound.roomId !== this._roomEngine.activeRoomId) {
        sampleSound.stop();
      }
      if (sampleSound.finished) {
        this._activeSamples.splice(i, 1);
      }
    }
  }
  onRoomDisposed = __name((event) => {
    if (event instanceof RoomEngineEvent) {
      for (let sampleSound of this._activeSamples)
        if (sampleSound.roomId === event.roomId) {
          sampleSound.stop();
        }
      this.update();
    }
  }, "onRoomDisposed");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._connection.removeMessageEvent(this._playSoundSampleMessageEvent);
      this._roomEngine.events.removeEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
      for (let sampleSound of this._activeSamples) sampleSound.stop();
      for (let loadingSample of this._loading.getValues()) {
        this.detach(loadingSample);
        loadingSample.close();
      }
      this._samplesById.dispose();
      this._loading.dispose();
      this._activeSamples.length = 0;
    }
  }
};
