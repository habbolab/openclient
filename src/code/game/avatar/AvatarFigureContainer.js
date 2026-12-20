var AvatarFigureContainer = class {
  static {
    __name(this, "AvatarFigureContainer");
  }
  _parts = new HabboMap();
  constructor(figureString) {
    this.parseFigureString(figureString);
  }
  getPartTypeIds() {
    return this._parts.getKeys();
  }
  hasPartType(partType) {
    return this._parts.getValue(partType) != null;
  }
  getPartSetId(partType) {
    return this._parts.getValue(partType)?.setId ?? 0;
  }
  getPartColorIds(partType) {
    return this._parts.getValue(partType)?.colorIds ?? [];
  }
  updatePart(partType, setId, colorIds) {
    this._parts.remove(partType);
    this._parts.add(partType, { type: partType, setId, colorIds: colorIds.slice() });
  }
  removePart(partType) {
    this._parts.remove(partType);
  }
  getFigureString() {
    let partStrings = [];
    for (let partType of this._parts.getKeys()) {
      let value = this._parts.getValue(partType);
      if (value != null) {
        partStrings.push(
          [value.type, String(value.setId), ...value.colorIds.map((colorId) => String(colorId))].join("-"),
        );
      }
    }
    return partStrings.join(".");
  }
  parseFigureString(figureString) {
    if (!(figureString == null || figureString === ""))
      for (let partString of figureString.split(".")) {
        let partTokens = partString.split("-");
        if (partTokens.length < 2) continue;
        let partType = partTokens[0];
        let setId = Number.parseInt(partTokens[1], 10);
        let colorIds = partTokens
          .slice(2)
          .map((colorId) => Number.parseInt(colorId, 10))
          .filter((colorId) => !Number.isNaN(colorId));
        this.updatePart(partType, Number.isNaN(setId) ? 0 : setId, colorIds);
      }
  }
};
