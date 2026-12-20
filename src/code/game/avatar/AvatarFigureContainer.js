var AvatarFigureContainer = class {
  static {
    __name(this, "AvatarFigureContainer");
  }
  _parts = new HabboMap();
  constructor(e) {
    this.parseFigureString(e);
  }
  getPartTypeIds() {
    return this._parts.getKeys();
  }
  hasPartType(e) {
    return this._parts.getValue(e) != null;
  }
  getPartSetId(e) {
    return this._parts.getValue(e)?.setId ?? 0;
  }
  getPartColorIds(e) {
    return this._parts.getValue(e)?.colorIds ?? [];
  }
  updatePart(e, setId, r) {
    this._parts.remove(e);
    this._parts.add(e, { type: e, setId, colorIds: r.slice() });
  }
  removePart(e) {
    this._parts.remove(e);
  }
  getFigureString() {
    let e = [];
    for (let t of this._parts.getKeys()) {
      let value = this._parts.getValue(t);
      if (value != null) {
        e.push([value.type, String(value.setId), ...value.colorIds.map((a) => String(a))].join("-"));
      }
    }
    return e.join(".");
  }
  parseFigureString(e) {
    if (!(e == null || e === ""))
      for (let t of e.split(".")) {
        let r = t.split("-");
        if (r.length < 2) continue;
        let a = r[0];
        let s = Number.parseInt(r[1], 10);
        let o = r
          .slice(2)
          .map((d) => Number.parseInt(d, 10))
          .filter((d) => !Number.isNaN(d));
        this.updatePart(a, Number.isNaN(s) ? 0 : s, o);
      }
  }
};
