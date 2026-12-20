var WardrobeView = class WardrobeView {
  static {
    __name(this, "WardrobeView");
  }
  static SLOTS_PER_COL = 7;
  _window;
  _model;
  _slotsColumnsList = null;
  _slotsColumnTemplate = null;
  _slotTemplate = null;
  constructor(model) {
    this._model = model;
    let assetByName = model.controller.manager.assets.getAssetByName("avatareditor_wardrobe_base");
    this._window =
      assetByName != null ? model.controller.manager.windowManager.buildFromXML(assetByName.content) : null;
    this._slotsColumnsList = this._window?.findChildByName("slots_columns_list");
    this._slotsColumnTemplate = this._slotsColumnsList?.findChildByName("slots_column_template");
    this._slotTemplate = this._slotsColumnTemplate?.findChildByName("slot_template") ?? null;
    this._slotsColumnTemplate?.removeListItems();
    this._slotsColumnsList?.removeListItems();
    let r = Math.trunc((model.availableSlots + WardrobeView.SLOTS_PER_COL - 1) / WardrobeView.SLOTS_PER_COL);
    for (let i = 0; i < r; i += 1) {
      let s = this._slotsColumnTemplate?.clone();
      if (s != null) {
        this._slotsColumnsList?.addListItem(s);
      }
    }
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  dispose() {
    this._model = null;
    this._window?.dispose();
    this._window = null;
    this._slotsColumnsList = null;
    this._slotsColumnTemplate?.dispose();
    this._slotsColumnTemplate = null;
    this._slotTemplate?.dispose();
    this._slotTemplate = null;
  }
  reset() {}
  update() {
    for (let i = 0; i < (this._slotsColumnsList?.numListItems ?? 0); i += 1)
      this._slotsColumnsList?.getListItemAt(i)?.removeListItems();
    for (let i = 0; i < (this._model?.slots.length ?? 0); i++) {
      let t = this._model?.slots[i];
      if (t == null) continue;
      let r = Math.trunc(i / WardrobeView.SLOTS_PER_COL);
      let a = this._slotsColumnsList?.getListItemAt(r);
      if (a != null) {
        a.addListItem(t.view);
        t.view.visible = true;
      }
    }
  }
  getWindowContainer() {
    return this._window;
  }
  get slotTemplate() {
    if (this._slotTemplate == null) throw new Error("Wardrobe slot template is not available.");
    return this._slotTemplate;
  }
};
