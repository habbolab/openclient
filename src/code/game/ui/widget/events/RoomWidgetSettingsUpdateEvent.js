var RoomWidgetSettingsUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, traxVolume, furniVolume, uiVolume, r9d1c425126fae4, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.traxVolume = traxVolume;
    this.furniVolume = furniVolume;
    this.uiVolume = uiVolume;
    this._r9d1c425126fae4 = r9d1c425126fae4;
  }
  static {
    __name(this, "RoomWidgetSettingsUpdateEvent");
  }
  static SETTINGS = "RWSUE_SETTINGS";
};
