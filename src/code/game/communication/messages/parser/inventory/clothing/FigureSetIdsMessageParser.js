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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._figureSetIds.push(wrapper.readInteger());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._boundFurnitureNames.push(wrapper.readString());
    return true;
  }
  get figureSetIds() {
    return this._figureSetIds;
  }
  get boundFurnitureNames() {
    return this._boundFurnitureNames;
  }
};
