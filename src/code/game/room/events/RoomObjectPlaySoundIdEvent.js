var RoomObjectPlaySoundIdEvent = class extends RoomObjectFurnitureActionEvent {
  constructor(t, roomObject, soundId, pitch = 1, o = false, d = false) {
    super(t, roomObject, o, d);
    this._soundId = soundId;
    this._pitch = pitch;
  }
  static {
    __name(this, "RoomObjectPlaySoundIdEvent");
  }
  static PLAY_SOUND = "ROPSIE_PLAY_SOUND";
  static PLAY_SOUND_AT_PITCH = "ROPSIE_PLAY_SOUND_AT_PITCH";
  get soundId() {
    return this._soundId;
  }
  get pitch() {
    return this._pitch;
  }
};
