var RoomWidgetSettingsUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, traxVolume, furniVolume, uiVolume, r9d1c425126fae4, d = false, c = false) {
    super(t, d, c);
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
