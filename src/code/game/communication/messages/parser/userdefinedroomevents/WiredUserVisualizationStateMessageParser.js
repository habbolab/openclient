var WiredUserVisualizationStateMessageParser = class {
  static {
    __name(this, "WiredUserVisualizationStateMessageParser");
  }
  _transparencies = null;
  _highlights = null;
  flush() {
    this._transparencies = [];
    this._highlights = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    this._transparencies = [];
    for (let r = 0; r < t; r++)
      this._transparencies.push(
        new UserTransparencyData(e.readInteger(), e.readInteger(), e.readBoolean(), e.readInteger()),
      );
    t = e.readInteger();
    if (t < 0) return false;
    this._highlights = [];
    for (let r = 0; r < t; r++)
      this._highlights.push(
        new UserHighlightData(
          e.readInteger(),
          e.readInteger(),
          e.readInteger(),
          e.readInteger(),
          e.readInteger(),
          e.readInteger(),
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
