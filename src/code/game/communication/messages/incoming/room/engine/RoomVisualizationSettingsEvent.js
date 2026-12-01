var RoomVisualizationSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomVisualizationSettingsEvent");
  }
  constructor(e) {
    super(e, RoomVisualizationSettingsParser);
  }
  getParser() {
    return this._parser;
  }
};
