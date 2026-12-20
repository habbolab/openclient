var RoomEngineObjectPlaySoundEvent = class extends RoomEngineObjectEvent {
  constructor(type, roomId, objectId, category, soundId, pitch = 1, bubbles = false, cancelable = false) {
    super(type, roomId, objectId, category);
    this._soundId = soundId;
    this._pitch = pitch;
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
