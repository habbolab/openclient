var RoomDimmerPresetsHandler = class extends BaseHandler {
  static {
    __name(this, "RoomDimmerPresetsHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new RoomDimmerPresetsMessageEvent((event) => this.onRoomDimmerPresets(event)));
  }
  onRoomDimmerPresets(messageEvent) {
    let parser = messageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (parser == null || session == null) return;
    let roomSessionDimmerPresetsEvent = new RoomSessionDimmerPresetsEvent(
      RoomSessionDimmerPresetsEvent.ROOM_DIMMER_PRESETS,
      session,
    );
    roomSessionDimmerPresetsEvent.selectedPresetId = parser.selectedPresetId;
    roomSessionDimmerPresetsEvent.itemId = parser.itemId;
    roomSessionDimmerPresetsEvent.isOn = parser.isOn;
    for (let i = 0; i < parser.presetCount; i++) {
      let preset = parser.getPreset(i);
      if (preset != null) {
        roomSessionDimmerPresetsEvent.storePreset(
          preset.id,
          preset.type,
          preset.color,
          preset.light,
          preset.dimmerLighting,
        );
      }
    }
    this.dispatch(roomSessionDimmerPresetsEvent);
  }
};
