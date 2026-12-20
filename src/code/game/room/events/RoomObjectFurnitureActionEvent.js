var RoomObjectFurnitureActionEvent = class extends RoomObjectEvent {
  static {
    __name(this, "RoomObjectFurnitureActionEvent");
  }
  static CURSOR_REQUEST_ARROW = "ROFCAE_MOUSE_ARROW";
  static CURSOR_REQUEST_BUTTON = "ROFCAE_MOUSE_BUTTON";
  static DICE_ACTIVATE = "ROFCAE_DICE_ACTIVATE";
  static DICE_OFF = "ROFCAE_DICE_OFF";
  static JUKEBOX_DISPOSE = "ROFCAE_JUKEBOX_DISPOSE";
  static JUKEBOX_INIT = "ROFCAE_JUKEBOX_INIT";
  static JUKEBOX_START = "ROFCAE_JUKEBOX_START";
  static JUKEBOX_MACHINE_STOP = "ROFCAE_JUKEBOX_MACHINE_STOP";
  static NFT_REWARD_BOX = "ROFCAE_NFT_REWARD_BOX";
  static ENTER_ONEWAYDOOR = "ROFCAE_ENTER_ONEWAYDOOR";
  static SOUND_MACHINE_DISPOSE = "ROFCAE_SOUND_MACHINE_DISPOSE";
  static SOUND_MACHINE_INIT = "ROFCAE_SOUND_MACHINE_INIT";
  static SOUND_MACHINE_START = "ROFCAE_SOUND_MACHINE_START";
  static SOUND_MACHINE_STOP = "ROFCAE_SOUND_MACHINE_STOP";
  static STICKIE = "ROFCAE_STICKIE";
  static USE_HABBOWHEEL = "ROFCAE_USE_HABBOWHEEL";
  constructor(type, roomObject, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
  }
};
