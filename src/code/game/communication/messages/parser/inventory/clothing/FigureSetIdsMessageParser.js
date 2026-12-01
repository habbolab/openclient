var FigureSetIdsMessageParser = class {
  static {
    __name(this, "FigureSetIdsMessageParser");
  }
  _figureSetIds = [];
  _boundFurnitureNames = [];
  flush() {
    this._figureSetIds = [];
    this._boundFurnitureNames = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._figureSetIds.push(e.readInteger());
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._boundFurnitureNames.push(e.readString());
    return true;
  }
  get figureSetIds() {
    return this._figureSetIds;
  }
  get boundFurnitureNames() {
    return this._boundFurnitureNames;
  }
};
