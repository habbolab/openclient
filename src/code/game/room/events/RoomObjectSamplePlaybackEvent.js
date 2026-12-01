var RoomObjectSamplePlaybackEvent = class extends RoomObjectFurnitureActionEvent {
  constructor(t, r, a, s = 1, o = false, d = false) {
    super(t, r, o, d);
    this._sampleId = a;
    this._pitch = s;
  }
  static {
    __name(this, "RoomObjectSamplePlaybackEvent");
  }
  static CHANGE_PITCH = "ROPSPE_CHANGE_PITCH";
  static PLAY_SAMPLE = "ROPSPE_PLAY_SAMPLE";
  static ROOM_OBJECT_DISPOSED = "ROPSPE_ROOM_OBJECT_DISPOSED";
  static ROOM_OBJECT_INITIALIZED = "ROPSPE_ROOM_OBJECT_INITIALIZED";
  get sampleId() {
    return this._sampleId;
  }
  get pitch() {
    return this._pitch;
  }
};
