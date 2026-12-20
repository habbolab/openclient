var RoomObjectSamplePlaybackEvent = class extends RoomObjectFurnitureActionEvent {
  constructor(t, roomObject, sampleId, pitch = 1, o = false, d = false) {
    super(t, roomObject, o, d);
    this._sampleId = sampleId;
    this._pitch = pitch;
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
