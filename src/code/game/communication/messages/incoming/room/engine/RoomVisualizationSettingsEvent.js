var RoomVisualizationSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomVisualizationSettingsEvent");
  }
  constructor(callback) {
    super(callback, RoomVisualizationSettingsParser);
  }
  getParser() {
    return this._parser;
  }
};
