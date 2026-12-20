var FurnitureSoundBlockLogic = class FurnitureSoundBlockLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureSoundBlockLogic");
  }
  static HIGHEST_SEMITONE = 12;
  static LOWEST_SEMITONE = -12;
  static STATE_UNINITIALIZED = -1;
  _state = FurnitureSoundBlockLogic.STATE_UNINITIALIZED;
  _sampleId = FurnitureSoundBlockLogic.STATE_UNINITIALIZED;
  _noPitch = false;
  _lastLocZ = 0;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectSamplePlaybackEvent.PLAY_SAMPLE,
      RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED,
      RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
    ]);
  }
  dispose() {
    if (
      this._state !== FurnitureSoundBlockLogic.STATE_UNINITIALIZED &&
      this.eventDispatcher != null &&
      this.object != null
    ) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectSamplePlaybackEvent(
          RoomObjectSamplePlaybackEvent.ROOM_OBJECT_DISPOSED,
          this.object,
          this._sampleId,
        ),
      );
    }
    super.dispose();
  }
  initialize(e) {
    super.initialize(e);
    if (e == null) return;
    let t = e.child("sound");
    if (t.length() === 0) return;
    let r = t.child("sample");
    if (r.length() === 0) return;
    let [a] = r.toArray();
    if (a == null || !(a instanceof Object) || !("attribute" in a)) return;
    let s = a;
    this._sampleId = Number.parseInt(String(s.attribute("id") ?? "-1"), 10);
    this._noPitch = String(s.attribute("nopitch") ?? "") === "true";
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_SOUNDBLOCK_RELATIVE_ANIMATION_SPEED, 1);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (this.object == null) return;
    let location = this.object.getLocation();
    let r = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (r != null) {
      if (
        this._state === FurnitureSoundBlockLogic.STATE_UNINITIALIZED &&
        this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1 &&
        location != null &&
        this.eventDispatcher != null
      ) {
        this._lastLocZ = location.z;
        this.eventDispatcher.dispatchEvent?.(
          new RoomObjectSamplePlaybackEvent(
            RoomObjectSamplePlaybackEvent.ROOM_OBJECT_INITIALIZED,
            this.object,
            this._sampleId,
            this.getPitchForHeight(location.z),
          ),
        );
      }
      if (
        this._state !== FurnitureSoundBlockLogic.STATE_UNINITIALIZED &&
        location != null &&
        this.eventDispatcher != null &&
        this._lastLocZ !== location.z
      ) {
        this.eventDispatcher.dispatchEvent?.(
          new RoomObjectSamplePlaybackEvent(
            RoomObjectSamplePlaybackEvent.CHANGE_PITCH,
            this.object,
            this._sampleId,
            this.getPitchForHeight(location.z),
          ),
        );
        this._lastLocZ = location.z;
      }
      if (
        this._state !== FurnitureSoundBlockLogic.STATE_UNINITIALIZED &&
        r.state !== this._state &&
        location != null &&
        this.eventDispatcher != null
      ) {
        this.playSoundAt(location.z);
      }
      this._state = r.state;
    }
  }
  playSoundAt(e) {
    if (this.object == null || this.eventDispatcher == null) return;
    let pitchForHeight = this.getPitchForHeight(e);
    this.object
      .getModelController()
      .setNumber(RoomObjectVariableEnum.FURNITURE_SOUNDBLOCK_RELATIVE_ANIMATION_SPEED, pitchForHeight);
    this.eventDispatcher.dispatchEvent?.(
      new RoomObjectSamplePlaybackEvent(
        RoomObjectSamplePlaybackEvent.PLAY_SAMPLE,
        this.object,
        this._sampleId,
        pitchForHeight,
      ),
    );
  }
  getPitchForHeight(e) {
    let t = (e * 2) | 0;
    if (t > FurnitureSoundBlockLogic.HIGHEST_SEMITONE) {
      t = Math.min(0, FurnitureSoundBlockLogic.LOWEST_SEMITONE + (t - FurnitureSoundBlockLogic.HIGHEST_SEMITONE - 1));
    }
    return this._noPitch ? 1 : Math.pow(2, t / 12);
  }
};
