var RoomObjectPlaySoundIdEvent = class extends RoomObjectFurnitureActionEvent {
  constructor(t, r, a, s = 1, o = false, d = false) {
    super(t, r, o, d);
    this._soundId = a;
    this._pitch = s;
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
