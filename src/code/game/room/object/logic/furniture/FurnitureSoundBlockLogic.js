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
  initialize(xml) {
    super.initialize(xml);
    if (xml == null) return;
    let soundXml = xml.child("sound");
    if (soundXml.length() === 0) return;
    let sampleXml = soundXml.child("sample");
    if (sampleXml.length() === 0) return;
    let [sampleNode] = sampleXml.toArray();
    if (sampleNode == null || !(sampleNode instanceof Object) || !("attribute" in sampleNode)) return;
    let sampleElement = sampleNode;
    this._sampleId = Number.parseInt(String(sampleElement.attribute("id") ?? "-1"), 10);
    this._noPitch = String(sampleElement.attribute("nopitch") ?? "") === "true";
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_SOUNDBLOCK_RELATIVE_ANIMATION_SPEED, 1);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (this.object == null) return;
    let location = this.object.getLocation();
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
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
        dataUpdateMessage.state !== this._state &&
        location != null &&
        this.eventDispatcher != null
      ) {
        this.playSoundAt(location.z);
      }
      this._state = dataUpdateMessage.state;
    }
  }
  playSoundAt(height) {
    if (this.object == null || this.eventDispatcher == null) return;
    let pitchForHeight = this.getPitchForHeight(height);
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
  getPitchForHeight(height) {
    let semitone = (height * 2) | 0;
    if (semitone > FurnitureSoundBlockLogic.HIGHEST_SEMITONE) {
      semitone = Math.min(
        0,
        FurnitureSoundBlockLogic.LOWEST_SEMITONE + (semitone - FurnitureSoundBlockLogic.HIGHEST_SEMITONE - 1),
      );
    }
    return this._noPitch ? 1 : Math.pow(2, semitone / 12);
  }
};
