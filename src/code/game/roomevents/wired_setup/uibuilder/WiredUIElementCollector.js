var WiredUIElementCollector = class extends WiredUIBuilder {
  static {
    __name(this, "WiredUIElementCollector");
  }
  constructor(presetManager) {
    super(presetManager, null, "", 0, false);
  }
  addElements(...elements) {
    for (let element of elements) this._collectedElements.push(element);
  }
  get collectedElements() {
    return this._collectedElements;
  }
};
