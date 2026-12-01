var FurniSamplePlaybackManager = class {
  constructor(e, t) {
    this._soundManager = e;
    this._roomEvents = t;
    this._roomEvents?.addEventListener?.(
      RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
      this.onRoomObjectInitializedEvent,
    );
    this._roomEvents?.addEventListener?.(
      RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED,
      this.onRoomObjectDisposedEvent,
    );
    this._roomEvents?.addEventListener?.(
      RoomEngineObjectSamplePlaybackEvent.PLAY_SAMPLE,
      this.onRoomObjectPlaySampleEvent,
    );
    this._roomEvents?.addEventListener?.(
      RoomEngineObjectSamplePlaybackEvent.CHANGE_PITCH,
      this.onRoomObjectChangeSamplePitchEvent,
    );
  }
  static {
    __name(this, "FurniSamplePlaybackManager");
  }
  _disposed = false;
  _loadedSamples = new HabboMap();
  _loadingSamples = new HabboMap();
  _objectsAwaitingSample = new HabboMap();
  _sampleCache = new HabboMap();
  _sampleIdByObject = new HabboMap();
  _pitchByObject = new HabboMap();
  _volume = 1;
  dispose() {
    if (!this._disposed) {
      this._roomEvents?.removeEventListener?.(
        RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
        this.onRoomObjectInitializedEvent,
      );
      this._roomEvents?.removeEventListener?.(
        RoomEngineObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED,
        this.onRoomObjectDisposedEvent,
      );
      this._roomEvents?.removeEventListener?.(
        RoomEngineObjectSamplePlaybackEvent.PLAY_SAMPLE,
        this.onRoomObjectPlaySampleEvent,
      );
      this._roomEvents?.removeEventListener?.(
        RoomEngineObjectSamplePlaybackEvent.CHANGE_PITCH,
        this.onRoomObjectChangeSamplePitchEvent,
      );
      this._roomEvents = null;
      for (let e of this._sampleIdByObject.getKeys()) this.removeSampleForFurni(e);
      for (let e of this._loadingSamples.getKeys()) this.removeSampleLoadListeners(e);
      this._loadedSamples.dispose();
      this._loadingSamples.dispose();
      this._objectsAwaitingSample.dispose();
      this._sampleCache.dispose();
      this._sampleIdByObject.dispose();
      this._pitchByObject.dispose();
      this._soundManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  updateVolume(e) {
    this._volume = e;
    for (let t of this._loadedSamples.getValues()) t.volume = this._volume;
  }
  onRoomObjectInitializedEvent = __name((e) => {
    if (e.sampleId !== -1) {
      if (this._pitchByObject.hasKey(e.objectId)) {
        this._pitchByObject.remove(e.objectId);
      }
      this._pitchByObject.add(e.objectId, e.pitch);
      this.addSampleForFurni(e.objectId, e.sampleId);
    }
  }, "onRoomObjectInitializedEvent");
  onRoomObjectDisposedEvent = __name((e) => {
    this.removeSampleForFurni(e.objectId);
  }, "onRoomObjectDisposedEvent");
  onRoomObjectPlaySampleEvent = __name((e) => {
    if (this._loadedSamples.getValue(e.objectId) != null) {
      this.playSample(e.objectId);
    }
  }, "onRoomObjectPlaySampleEvent");
  onRoomObjectChangeSamplePitchEvent = __name((e) => {
    if (this._loadedSamples.getValue(e.objectId) != null) {
      this.changeSamplePitch(e.objectId, e.pitch);
    }
  }, "onRoomObjectChangeSamplePitchEvent");
  addSampleForFurni(e, t) {
    if (this._loadedSamples.getValue(e) != null) return;
    if (this._sampleIdByObject.hasKey(e)) {
      this._sampleIdByObject.replace(e, t);
    } else {
      this._sampleIdByObject.add(e, t);
    }
    let r = this._sampleCache.getValue(t);
    if (r != null) {
      this.onSampleLoadComplete(e, t, r);
      return;
    }
    let a = this._objectsAwaitingSample.getValue(t);
    if (a != null) {
      if (!a.includes(e)) {
        a.push(e);
      }
      return;
    }
    this._objectsAwaitingSample.add(t, [e]);
    this.loadSample(t);
  }
  removeSampleForFurni(e) {
    let t = this._loadedSamples.getValue(e);
    let r = this._sampleIdByObject.remove(e);
    if (t != null) {
      this._soundManager?.removeUpdateReceiver(t);
      t.dispose();
      this._loadedSamples.remove(e);
    }
    if (r != null) {
      let a = this._objectsAwaitingSample.getValue(r);
      if (a != null) {
        let s = a.indexOf(e);
        if (s >= 0) {
          a.splice(s, 1);
        }
      }
      if (!this._sampleIdByObject.hasValue(r)) {
        this._sampleCache.remove(r);
      }
    }
    if (this._pitchByObject.hasKey(e)) {
      this._pitchByObject.remove(e);
    }
  }
  playSample(e) {
    let t = this._loadedSamples.getValue(e);
    if (t != null) {
      t.stop();
      t.play();
    }
  }
  changeSamplePitch(e, t) {
    this._loadedSamples.getValue(e)?.setPitch(t);
  }
  loadSample(e) {
    if (this._soundManager == null) return;
    let t = this._soundManager.getProperty("flash.dynamic.download.url");
    t += this._soundManager.getProperty("flash.dynamic.download.samples.template");
    t = t.replace(/%typeid%/, e.toString());
    let r = new URLRequest(t);
    let a = new Sound();
    a.addEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    a.addEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
    a.load(r);
    this._loadingSamples.add(a, e);
  }
  onSampleLoaded = __name((e) => {
    if (this.disposed) return;
    let t = e.target;
    if (t == null) return;
    let r = this._loadingSamples.remove(t);
    this.removeSampleLoadListeners(t);
    if (r == null) return;
    let a = (this._objectsAwaitingSample.remove(r) ?? []).filter((s) => this._sampleIdByObject.getValue(s) === r);
    if (a.length !== 0) {
      this._sampleCache.add(r, t);
      for (let s of a) this.onSampleLoadComplete(s, r, t);
    }
  }, "onSampleLoaded");
  onSampleLoadComplete(e, t, r) {
    if (this._sampleIdByObject.getValue(e) !== t || this._loadedSamples.getValue(e) != null) return;
    let a = new HabboSoundWithPitch(r, this._pitchByObject.getValue(e) ?? 1);
    this._soundManager?.registerUpdateReceiver(a, 0);
    a.volume = this._volume;
    this._loadedSamples.add(e, a);
  }
  ioErrorHandler = __name((e) => {
    if (this.disposed) return;
    let t = e.target;
    if (t == null) return;
    let r = this._loadingSamples.remove(t);
    this.removeSampleLoadListeners(t);
    if (r != null) {
      this._objectsAwaitingSample.remove(r);
    }
  }, "ioErrorHandler");
  removeSampleLoadListeners(e) {
    e.removeEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    e.removeEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
  }
};
