var RoomDimmerPresetsHandler = class extends BaseHandler {
  static {
    __name(this, "RoomDimmerPresetsHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new RoomDimmerPresetsMessageEvent((r) => this.onRoomDimmerPresets(r)));
  }
  onRoomDimmerPresets(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (t == null || r == null) return;
    let a = new RoomSessionDimmerPresetsEvent(RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS, r);
    a.selectedPresetId = t.selectedPresetId;
    a.itemId = t.itemId;
    a.isOn = t.isOn;
    for (let s = 0; s < t.presetCount; s++) {
      let o = t.getPreset(s);
      if (o != null) {
        a.storePreset(o.id, o.type, o.color, o.light, o.dimmerLighting);
      }
    }
    this.dispatch(a);
  }
};
