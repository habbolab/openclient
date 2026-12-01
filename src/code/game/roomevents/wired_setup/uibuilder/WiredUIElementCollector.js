var WiredUIElementCollector = class extends WiredUIBuilder {
  static {
    __name(this, "WiredUIElementCollector");
  }
  constructor(e) {
    super(e, null, "", 0, false);
  }
  addElements(...e) {
    for (let t of e) this._collectedElements.push(t);
  }
  get collectedElements() {
    return this._collectedElements;
  }
};
