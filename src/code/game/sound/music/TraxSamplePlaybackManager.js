var TraxSamplePlaybackManager = class TraxSamplePlaybackManager {
  constructor(e, t, r) {
    this._soundManager = e;
    this._roomEngine = t;
    this._connection = r;
    this._r46a438c0f5069b = new PlaySoundSampleMessageEvent((a) => {
      if (!(a instanceof PlaySoundSampleMessageEvent)) return;
      let s = a.getParser();
      if (s != null) {
        this.playSample(s.sampleId, s.roomId);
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
    let r = new TraxSampleSound(e, t, this._volume);
    this._ra1303c94968c7e.push(r);
    let a = this._samplesById.getValue(e);
    if (a != null) r.start(a);
    else if (!this._loading.hasKey(e)) {
      let s = new Sound();
      this._loading.add(e, s);
      s.addEventListener(FlashEvent.COMPLETE, this._rc2dfed5bedf674);
      s.addEventListener(IOErrorEvent.IO_ERROR, this._r329df937987607);
      s.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this._r329df937987607);
      let o =
        this._soundManager.getProperty("flash.dynamic.download.url") +
        this._soundManager.getProperty("flash.dynamic.download.samples.template");
      try {
        s.load(new URLRequest(o.replace(/%typeid%/, String(e))));
      } catch {
        this._rd139be5c3501b2(s, false);
      }
    }
    return r;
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
    let r = this._loading.getValues().indexOf(e);
    if (r === -1) return;
    let a = this._loading.getKey(r);
    this.detach(e);
    this._loading.remove(a);
    if (t) {
      this._samplesById.add(a, e);
    }
    for (let s of this._ra1303c94968c7e)
      if (s.sampleId === a && !s.finished && !s.ready) {
        if (t && (s.roomId === -1 || s.roomId === this._roomEngine.activeRoomId) && this._r5bab266e3acec0(a)) {
          s.start(e);
        } else {
          s.stop();
        }
      }
  }
  updateVolume(e) {
    this._volume = e;
    for (let t of this._ra1303c94968c7e) t.volume = e;
  }
  update() {
    for (let e = this._ra1303c94968c7e.length - 1; e >= 0; e--) {
      let t = this._ra1303c94968c7e[e];
      if (t.roomId !== -1 && t.roomId !== this._roomEngine.activeRoomId) {
        t.stop();
      }
      if (t.finished) {
        this._ra1303c94968c7e.splice(e, 1);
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
