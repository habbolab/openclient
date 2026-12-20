var RoomEngineSoundMachineEvent = class extends RoomEngineObjectEvent {
  static {
    __name(this, "RoomEngineSoundMachineEvent");
  }
  static SOUND_MACHINE_INIT = "ROSM_SOUND_MACHINE_INIT";
  static SOUND_MACHINE_SWITCHED_ON = "ROSM_SOUND_MACHINE_SWITCHED_ON";
  static SOUND_MACHINE_SWITCHED_OFF = "ROSM_SOUND_MACHINE_SWITCHED_OFF";
  static SOUND_MACHINE_DISPOSE = "ROSM_SOUND_MACHINE_DISPOSE";
  static JUKEBOX_INIT = "ROSM_JUKEBOX_INIT";
  static JUKEBOX_SWITCHED_ON = "ROSM_JUKEBOX_SWITCHED_ON";
  static JUKEBOX_SWITCHED_OFF = "ROSM_JUKEBOX_SWITCHED_OFF";
  static JUKEBOX_DISPOSE = "ROSM_JUKEBOX_DISPOSE";
  constructor(type, roomId, objectId, category, bubbles = false, cancelable = false) {
    super(type, roomId, objectId, category, bubbles, cancelable);
  }
};
