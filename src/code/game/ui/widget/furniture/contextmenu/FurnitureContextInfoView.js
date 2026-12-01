var FurnitureContextInfoView = class extends ButtonMenuView {
  static {
    __name(this, "FurnitureContextInfoView");
  }
  _object = null;
  _title = "";
  get roomObject() {
    return this._object;
  }
  constructor(e) {
    super(e);
  }
  dispose() {
    this._object = null;
    super.dispose();
  }
  static setup(e, t, r = "") {
    e._object = t;
    e._title = r;
    this.setupContext(e);
  }
};
