var RoomObjectPlaySoundIdEvent = class extends RoomObjectFurnitureActionEvent {
  constructor(type, roomObject, soundId, pitch = 1, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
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
