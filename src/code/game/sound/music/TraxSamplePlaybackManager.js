var TraxSamplePlaybackManager = class TraxSamplePlaybackManager {
  constructor(soundManager, roomEngine, connection) {
    this._soundManager = soundManager;
    this._roomEngine = roomEngine;
    this._connection = connection;
    this._r46a438c0f5069b = new PlaySoundSampleMessageEvent((event) => {
      if (!(event instanceof PlaySoundSampleMessageEvent)) return;
      let parser = event.getParser();
      if (parser != null) {
        this.playSample(parser.sampleId, parser.roomId);
      }
    });
    this._connection.addMessageEvent(this._r46a438c0f5069b);
    this._roomEngine.events.addEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
  }
  static {
    __name(this, "TraxSamplePlaybackManager");
  }
  static _rc78cb1796be704 = 30;
  static _r469331dba1ca96 = 6;
  _samplesById = new HabboMap();
  _loading = new HabboMap();
  _ra1303c94968c7e = [];
  _r46a438c0f5069b;
  _volume = 1;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  playSample(sampleId, roomId = -1) {
    sampleId |= 0;
    if (
      this._disposed ||
      !TraxSamplePacks._r0e11451aa00df4(sampleId) ||
      (roomId !== -1 && roomId !== this._roomEngine.activeRoomId) ||
      !this._r5bab266e3acec0(sampleId)
    )
      return null;
    let traxSampleSound = new TraxSampleSound(sampleId, roomId, this._volume);
    this._ra1303c94968c7e.push(traxSampleSound);
    let value = this._samplesById.getValue(sampleId);
    if (value != null) traxSampleSound.start(value);
    else if (!this._loading.hasKey(sampleId)) {
      let sound = new Sound();
      this._loading.add(sampleId, sound);
      sound.addEventListener(FlashEvent.COMPLETE, this._rc2dfed5bedf674);
      sound.addEventListener(IOErrorEvent.IO_ERROR, this._r329df937987607);
      sound.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this._r329df937987607);
      let url =
        this._soundManager.getProperty("flash.dynamic.download.url") +
        this._soundManager.getProperty("flash.dynamic.download.samples.template");
      try {
        sound.load(new URLRequest(url.replace(/%typeid%/, String(sampleId))));
      } catch {
        this._rd139be5c3501b2(sound, false);
      }
    }
    return traxSampleSound;
  }
  _r5bab266e3acec0(sampleId) {
    let now = getTimer() | 0;
    let activeCount = 0;
    for (let sampleSound of this._ra1303c94968c7e)
      if (
        !(!sampleSound.ready || sampleSound.finished) &&
        ((sampleSound.sampleId === sampleId &&
          (now - sampleSound._r13709688675602) >>> 0 <= TraxSamplePlaybackManager._rc78cb1796be704) ||
          ++activeCount >= TraxSamplePlaybackManager._r469331dba1ca96)
      )
        return false;
    return true;
  }
  _rc2dfed5bedf674 = __name((event) => {
    if (event.target instanceof Sound) {
      this._rd139be5c3501b2(event.target, true);
    }
  }, "_rc2dfed5bedf674");
  _r329df937987607 = __name((event) => {
    if (event.target instanceof Sound) {
      this._rd139be5c3501b2(event.target, false);
    }
  }, "_r329df937987607");
  detach(sound) {
    sound.removeEventListener(FlashEvent.COMPLETE, this._rc2dfed5bedf674);
    sound.removeEventListener(IOErrorEvent.IO_ERROR, this._r329df937987607);
    sound.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this._r329df937987607);
  }
  _rd139be5c3501b2(sound, loaded) {
    let index = this._loading.getValues().indexOf(sound);
    if (index === -1) return;
    let key = this._loading.getKey(index);
    this.detach(sound);
    this._loading.remove(key);
    if (loaded) {
      this._samplesById.add(key, sound);
    }
    for (let sampleSound of this._ra1303c94968c7e)
      if (sampleSound.sampleId === key && !sampleSound.finished && !sampleSound.ready) {
        if (
          loaded &&
          (sampleSound.roomId === -1 || sampleSound.roomId === this._roomEngine.activeRoomId) &&
          this._r5bab266e3acec0(key)
        ) {
          sampleSound.start(sound);
        } else {
          sampleSound.stop();
        }
      }
  }
  updateVolume(volume) {
    this._volume = volume;
    for (let sampleSound of this._ra1303c94968c7e) sampleSound.volume = volume;
  }
  update() {
    for (let i = this._ra1303c94968c7e.length - 1; i >= 0; i--) {
      let sampleSound = this._ra1303c94968c7e[i];
      if (sampleSound.roomId !== -1 && sampleSound.roomId !== this._roomEngine.activeRoomId) {
        sampleSound.stop();
      }
      if (sampleSound.finished) {
        this._ra1303c94968c7e.splice(i, 1);
      }
    }
  }
  onRoomDisposed = __name((event) => {
    if (event instanceof RoomEngineEvent) {
      for (let sampleSound of this._ra1303c94968c7e)
        if (sampleSound.roomId === event.roomId) {
          sampleSound.stop();
        }
      this.update();
    }
  }, "onRoomDisposed");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._connection.removeMessageEvent(this._r46a438c0f5069b);
      this._roomEngine.events.removeEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
      for (let sampleSound of this._ra1303c94968c7e) sampleSound.stop();
      for (let loadingSample of this._loading.getValues()) {
        this.detach(loadingSample);
        loadingSample.close();
      }
      this._samplesById.dispose();
      this._loading.dispose();
      this._ra1303c94968c7e.length = 0;
    }
  }
};
