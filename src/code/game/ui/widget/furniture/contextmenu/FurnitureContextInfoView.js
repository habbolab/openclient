var FurnitureContextInfoView = class extends ButtonMenuView {
  static {
    __name(this, "FurnitureContextInfoView");
  }
  _object = null;
  _title = "";
  get roomObject() {
    return this._object;
  }
  constructor(unknownIHabboUiWidgetContextmenu1) {
    super(unknownIHabboUiWidgetContextmenu1);
  }
  dispose() {
    this._object = null;
    super.dispose();
  }
  static setup(furnitureContextInfoView, roomObject, title = "") {
    furnitureContextInfoView._object = roomObject;
    furnitureContextInfoView._title = title;
    this.setupContext(furnitureContextInfoView);
  }
};
