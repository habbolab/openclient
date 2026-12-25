var RoomWidgetSettingsUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, traxVolume, furniVolume, uiVolume, masterVolume, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.traxVolume = traxVolume;
    this.furniVolume = furniVolume;
    this.uiVolume = uiVolume;
    this.masterVolume = masterVolume;
  }
  static {
    __name(this, "RoomWidgetSettingsUpdateEvent");
  }
  static SETTINGS = "RWSUE_SETTINGS";
};
