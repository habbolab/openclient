var RoomWidgetWaveUpdateEvent = class RoomWidgetWaveUpdateEvent extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetWaveUpdateEvent");
  }
  static WAVE_UPDATE = "RWUE_WAVE";
  constructor(e = false, t = false) {
    super(RoomWidgetWaveUpdateEvent.WAVE_UPDATE, e, t);
  }
};
