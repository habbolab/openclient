var TraxSamplePlaybackManager = class TraxSamplePlaybackManager {
  constructor(soundManager, roomEngine, connection) {
    this._soundManager = soundManager;
    this._roomEngine = roomEngine;
    this._connection = connection;
    this._r46a438c0f5069b = new PlaySoundSampleMessageEvent((a) => {
      if (!(a instanceof PlaySoundSampleMessageEvent)) return;
      let parser = a.getParser();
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
  playSample(e, t = -1) {
    e |= 0;
    if (
      this._disposed ||
      !TraxSamplePacks._r0e11451aa00df4(e) ||
      (t !== -1 && t !== this._roomEngine.activeRoomId) ||
      !this._r5bab266e3acec0(e)
    )
      return null;
    let traxSampleSound = new TraxSampleSound(e, t, this._volume);
    this._ra1303c94968c7e.push(traxSampleSound);
    let value = this._samplesById.getValue(e);
    if (value != null) traxSampleSound.start(value);
    else if (!this._loading.hasKey(e)) {
      let sound = new Sound();
      this._loading.add(e, sound);
      sound.addEventListener(FlashEvent.COMPLETE, this._rc2dfed5bedf674);
      sound.addEventListener(IOErrorEvent.IO_ERROR, this._r329df937987607);
      sound.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this._r329df937987607);
      let o =
        this._soundManager.getProperty("flash.dynamic.download.url") +
        this._soundManager.getProperty("flash.dynamic.download.samples.template");
      try {
        sound.load(new URLRequest(o.replace(/%typeid%/, String(e))));
      } catch {
        this._rd139be5c3501b2(sound, false);
      }
    }
    return traxSampleSound;
  }
  _r5bab266e3acec0(e) {
    let t = getTimer() | 0;
    let r = 0;
    for (let a of this._ra1303c94968c7e)
      if (
        !(!a.ready || a.finished) &&
        ((a.sampleId === e && (t - a._r13709688675602) >>> 0 <= TraxSamplePlaybackManager._rc78cb1796be704) ||
          ++r >= TraxSamplePlaybackManager._r469331dba1ca96)
      )
        return false;
    return true;
  }
  _rc2dfed5bedf674 = __name((e) => {
    if (e.target instanceof Sound) {
      this._rd139be5c3501b2(e.target, true);
    }
  }, "_rc2dfed5bedf674");
  _r329df937987607 = __name((e) => {
    if (e.target instanceof Sound) {
      this._rd139be5c3501b2(e.target, false);
    }
  }, "_r329df937987607");
  detach(e) {
    e.removeEventListener(FlashEvent.COMPLETE, this._rc2dfed5bedf674);
    e.removeEventListener(IOErrorEvent.IO_ERROR, this._r329df937987607);
    e.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this._r329df937987607);
  }
  _rd139be5c3501b2(e, t) {
    let index = this._loading.getValues().indexOf(e);
    if (index === -1) return;
    let key = this._loading.getKey(index);
    this.detach(e);
    this._loading.remove(key);
    if (t) {
      this._samplesById.add(key, e);
    }
    for (let s of this._ra1303c94968c7e)
      if (s.sampleId === key && !s.finished && !s.ready) {
        if (t && (s.roomId === -1 || s.roomId === this._roomEngine.activeRoomId) && this._r5bab266e3acec0(key)) {
          s.start(e);
        } else {
          s.stop();
        }
      }
  }
  updateVolume(volume) {
    this._volume = volume;
    for (let t of this._ra1303c94968c7e) t.volume = volume;
  }
  update() {
    for (let i = this._ra1303c94968c7e.length - 1; i >= 0; i--) {
      let t = this._ra1303c94968c7e[i];
      if (t.roomId !== -1 && t.roomId !== this._roomEngine.activeRoomId) {
        t.stop();
      }
      if (t.finished) {
        this._ra1303c94968c7e.splice(i, 1);
      }
    }
  }
  onRoomDisposed = __name((e) => {
    if (e instanceof RoomEngineEvent) {
      for (let t of this._ra1303c94968c7e)
        if (t.roomId === e.roomId) {
          t.stop();
        }
      this.update();
    }
  }, "onRoomDisposed");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._connection.removeMessageEvent(this._r46a438c0f5069b);
      this._roomEngine.events.removeEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomDisposed);
      for (let e of this._ra1303c94968c7e) e.stop();
      for (let e of this._loading.getValues()) {
        this.detach(e);
        e.close();
      }
      this._samplesById.dispose();
      this._loading.dispose();
      this._ra1303c94968c7e.length = 0;
    }
  }
};
