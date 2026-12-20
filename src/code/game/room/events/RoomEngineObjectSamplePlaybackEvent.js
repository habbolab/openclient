var RoomEngineObjectSamplePlaybackEvent = class extends RoomEngineObjectEvent {
  constructor(t, r, a, s, sampleId, pitch = 1, c = false, f = false) {
    super(t, r, a, s);
    this._sampleId = sampleId;
    this._pitch = pitch;
  }
  static {
    __name(this, "RoomEngineObjectSamplePlaybackEvent");
  }
  static ROOM_OBJECT_INITIALIZED = "REOSPE_ROOM_OBJECT_INITIALIZED";
  static ROOM_OBJECT_DISPOSED = "REOSPE_ROOM_OBJECT_DISPOSED";
  static PLAY_SAMPLE = "REOSPE_PLAY_SAMPLE";
  static CHANGE_PITCH = "REOSPE_CHANGE_PITCH";
  get sampleId() {
    return this._sampleId;
  }
  get pitch() {
    return this._pitch;
  }
};
