var RoomWidgetStoreSettingsMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetStoreSettingsMessage");
  }
  static PREVIEW_SOUND_SETTING = "RWSSM_PREVIEW_SOUND";
  static STORE_ALL_SETTINGS = "RWSSM_STORE_SETTINGS";
  static STORE_CHAT = "RWSSM_STORE_CHAT";
  static STORE_SOUND_SETTING = "RWSSM_STORE_SOUND";
  traxVolume;
  _r9d1c425126fae4;
  furniVolume;
  genericVolume;
  _chatSetting;
  constructor(type) {
    super(type);
  }
};
