var RoomWidgetWaveUpdateEvent = class RoomWidgetWaveUpdateEvent extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetWaveUpdateEvent");
  }
  static WAVE_UPDATE = "RWUE_WAVE";
  constructor(bubbles = false, cancelable = false) {
    super(RoomWidgetWaveUpdateEvent.WAVE_UPDATE, bubbles, cancelable);
  }
};
