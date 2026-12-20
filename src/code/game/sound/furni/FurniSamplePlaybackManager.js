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
      for (let objectId of this._sampleIdByObject.getKeys()) this.removeSampleForFurni(objectId);
      for (let sample of this._loadingSamples.getKeys()) this.removeSampleLoadListeners(sample);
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
    for (let sample of this._loadedSamples.getValues()) sample.volume = this._volume;
  }
  onRoomObjectInitializedEvent = __name((event) => {
    if (event.sampleId !== -1) {
      if (this._pitchByObject.hasKey(event.objectId)) {
        this._pitchByObject.remove(event.objectId);
      }
      this._pitchByObject.add(event.objectId, event.pitch);
      this.addSampleForFurni(event.objectId, event.sampleId);
    }
  }, "onRoomObjectInitializedEvent");
  onRoomObjectDisposedEvent = __name((event) => {
    this.removeSampleForFurni(event.objectId);
  }, "onRoomObjectDisposedEvent");
  onRoomObjectPlaySampleEvent = __name((event) => {
    if (this._loadedSamples.getValue(event.objectId) != null) {
      this.playSample(event.objectId);
    }
  }, "onRoomObjectPlaySampleEvent");
  onRoomObjectChangeSamplePitchEvent = __name((event) => {
    if (this._loadedSamples.getValue(event.objectId) != null) {
      this.changeSamplePitch(event.objectId, event.pitch);
    }
  }, "onRoomObjectChangeSamplePitchEvent");
  addSampleForFurni(objectId, sampleId) {
    if (this._loadedSamples.getValue(objectId) != null) return;
    if (this._sampleIdByObject.hasKey(objectId)) {
      this._sampleIdByObject.replace(objectId, sampleId);
    } else {
      this._sampleIdByObject.add(objectId, sampleId);
    }
    let value = this._sampleCache.getValue(sampleId);
    if (value != null) {
      this.onSampleLoadComplete(objectId, sampleId, value);
      return;
    }
    let awaitingObjectIds = this._objectsAwaitingSample.getValue(sampleId);
    if (awaitingObjectIds != null) {
      if (!awaitingObjectIds.includes(objectId)) {
        awaitingObjectIds.push(objectId);
      }
      return;
    }
    this._objectsAwaitingSample.add(sampleId, [objectId]);
    this.loadSample(sampleId);
  }
  removeSampleForFurni(objectId) {
    let value = this._loadedSamples.getValue(objectId);
    let sampleId = this._sampleIdByObject.remove(objectId);
    if (value != null) {
      this._soundManager?.removeUpdateReceiver(value);
      value.dispose();
      this._loadedSamples.remove(objectId);
    }
    if (sampleId != null) {
      let value = this._objectsAwaitingSample.getValue(sampleId);
      if (value != null) {
        let index = value.indexOf(objectId);
        if (index >= 0) {
          value.splice(index, 1);
        }
      }
      if (!this._sampleIdByObject.hasValue(sampleId)) {
        this._sampleCache.remove(sampleId);
      }
    }
    if (this._pitchByObject.hasKey(objectId)) {
      this._pitchByObject.remove(objectId);
    }
  }
  playSample(objectId) {
    let value = this._loadedSamples.getValue(objectId);
    if (value != null) {
      value.stop();
      value.play();
    }
  }
  changeSamplePitch(objectId, pitch) {
    this._loadedSamples.getValue(objectId)?.setPitch(pitch);
  }
  loadSample(sampleId) {
    if (this._soundManager == null) return;
    let url = this._soundManager.getProperty("flash.dynamic.download.url");
    url += this._soundManager.getProperty("flash.dynamic.download.samples.template");
    url = url.replace(/%typeid%/, sampleId.toString());
    let urlRequest = new URLRequest(url);
    let sound = new Sound();
    sound.addEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    sound.addEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
    sound.load(urlRequest);
    this._loadingSamples.add(sound, sampleId);
  }
  onSampleLoaded = __name((event) => {
    if (this.disposed) return;
    let target = event.target;
    if (target == null) return;
    let sampleId = this._loadingSamples.remove(target);
    this.removeSampleLoadListeners(target);
    if (sampleId == null) return;
    let objectIds = (this._objectsAwaitingSample.remove(sampleId) ?? []).filter(
      (objectId) => this._sampleIdByObject.getValue(objectId) === sampleId,
    );
    if (objectIds.length !== 0) {
      this._sampleCache.add(sampleId, target);
      for (let objectId of objectIds) this.onSampleLoadComplete(objectId, sampleId, target);
    }
  }, "onSampleLoaded");
  onSampleLoadComplete(objectId, sampleId, sound) {
    if (this._sampleIdByObject.getValue(objectId) !== sampleId || this._loadedSamples.getValue(objectId) != null)
      return;
    let habboSoundWithPitch = new HabboSoundWithPitch(sound, this._pitchByObject.getValue(objectId) ?? 1);
    this._soundManager?.registerUpdateReceiver(habboSoundWithPitch, 0);
    habboSoundWithPitch.volume = this._volume;
    this._loadedSamples.add(objectId, habboSoundWithPitch);
  }
  ioErrorHandler = __name((event) => {
    if (this.disposed) return;
    let target = event.target;
    if (target == null) return;
    let sampleId = this._loadingSamples.remove(target);
    this.removeSampleLoadListeners(target);
    if (sampleId != null) {
      this._objectsAwaitingSample.remove(sampleId);
    }
  }, "ioErrorHandler");
  removeSampleLoadListeners(sound) {
    sound.removeEventListener(FlashEvent.COMPLETE, this.onSampleLoaded);
    sound.removeEventListener(IOErrorEvent.IO_ERROR, this.ioErrorHandler);
  }
};
