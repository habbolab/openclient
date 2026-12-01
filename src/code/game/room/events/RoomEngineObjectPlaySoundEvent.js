var RoomEngineObjectPlaySoundEvent = class extends RoomEngineObjectEvent {
  constructor(t, r, a, s, o, d = 1, c = false, f = false) {
    super(t, r, a, s);
    this._soundId = o;
    this._pitch = d;
  }
  static {
    __name(this, "RoomEngineObjectPlaySoundEvent");
  }
  static PLAY_SOUND = "REPSE_PLAY_SOUND";
  static PLAY_SOUND_AT_PITCH = "REPSE_PLAY_SOUND_AT_PITCH";
  get soundId() {
    return this._soundId;
  }
  get pitch() {
    return this._pitch;
  }
};
