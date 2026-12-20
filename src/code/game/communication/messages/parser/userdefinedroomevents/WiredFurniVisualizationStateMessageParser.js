var WiredFurniVisualizationStateMessageParser = class {
  static {
    __name(this, "WiredFurniVisualizationStateMessageParser");
  }
  _transparencies = null;
  _highlights = null;
  flush() {
    this._transparencies = [];
    this._highlights = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._transparencies = [];
    for (let i = 0; i < count; i++)
      this._transparencies.push(
        new FurniTransparencyData(
          wrapper.readInteger(),
          wrapper.readInteger(),
          wrapper.readBoolean(),
          wrapper.readInteger(),
        ),
      );
    count = wrapper.readInteger();
    if (count < 0) return false;
    this._highlights = [];
    for (let i = 0; i < count; i++)
      this._highlights.push(
        new FurniHighlightData(
          wrapper.readInteger(),
          wrapper.readInteger(),
          wrapper.readInteger(),
          wrapper.readInteger(),
          wrapper.readInteger(),
          wrapper.readInteger(),
        ),
      );
    return true;
  }
  get transparencies() {
    return this._transparencies;
  }
  get highlights() {
    return this._highlights;
  }
};
