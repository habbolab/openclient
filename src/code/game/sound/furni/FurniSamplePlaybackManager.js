var FurniSamplePlaybackManager = class {
  constructor(soundManager, roomEvents) {
    this._soundManager = soundManager;
    this._roomEvents = roomEvents;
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
  updateVolume(volume) {
    this._volume = volume;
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
    let value = this._sampleCache.getValue(t);
    if (value != null) {
      this.onSampleLoadComplete(e, t, value);
      return;
    }
    let value2 = this._objectsAwaitingSample.getValue(t);
    if (value2 != null) {
      if (!value2.includes(e)) {
        value2.push(e);
      }
      return;
    }
    this._objectsAwaitingSample.add(t, [e]);
    this.loadSample(t);
  }
  removeSampleForFurni(e) {
    let value = this._loadedSamples.getValue(e);
    let r = this._sampleIdByObject.remove(e);
    if (value != null) {
      this._soundManager?.removeUpdateReceiver(value);
      value.dispose();
      this._loadedSamples.remove(e);
    }
    if (r != null) {
      let value = this._objectsAwaitingSample.getValue(r);
      if (value != null) {
        let index = value.indexOf(e);
        if (index >= 0) {
          value.splice(index, 1);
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
    let value = this._loadedSamples.getValue(e);
    if (value != null) {
      value.stop();
      value.play();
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
    let urlRequest = new URLRequest(t);
    let sound = new Sound();
    sound.addEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    sound.addEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
    sound.load(urlRequest);
    this._loadingSamples.add(sound, e);
  }
  onSampleLoaded = __name((e) => {
    if (this.disposed) return;
    let target = e.target;
    if (target == null) return;
    let r = this._loadingSamples.remove(target);
    this.removeSampleLoadListeners(target);
    if (r == null) return;
    let a = (this._objectsAwaitingSample.remove(r) ?? []).filter((s) => this._sampleIdByObject.getValue(s) === r);
    if (a.length !== 0) {
      this._sampleCache.add(r, target);
      for (let s of a) this.onSampleLoadComplete(s, r, target);
    }
  }, "onSampleLoaded");
  onSampleLoadComplete(e, t, r) {
    if (this._sampleIdByObject.getValue(e) !== t || this._loadedSamples.getValue(e) != null) return;
    let habboSoundWithPitch = new HabboSoundWithPitch(r, this._pitchByObject.getValue(e) ?? 1);
    this._soundManager?.registerUpdateReceiver(habboSoundWithPitch, 0);
    habboSoundWithPitch.volume = this._volume;
    this._loadedSamples.add(e, habboSoundWithPitch);
  }
  ioErrorHandler = __name((e) => {
    if (this.disposed) return;
    let target = e.target;
    if (target == null) return;
    let r = this._loadingSamples.remove(target);
    this.removeSampleLoadListeners(target);
    if (r != null) {
      this._objectsAwaitingSample.remove(r);
    }
  }, "ioErrorHandler");
  removeSampleLoadListeners(e) {
    e.removeEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    e.removeEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
  }
};
