var WardrobeModel = class {
  static {
    __name(this, "WardrobeModel");
  }
  _controller;
  _view = null;
  _slots = null;
  _isInitialized = false;
  constructor(e) {
    this._controller = e;
  }
  get availableSlots() {
    return this.controller.manager.getInteger("avatareditor.wardrobe.slots", 10);
  }
  dispose() {
    this._controller = null;
    for (let e of this._slots?.getValues() ?? []) e.dispose();
    this._slots = null;
    this._view?.dispose();
    this._view = null;
    this._isInitialized = false;
  }
  reset() {
    this._isInitialized = false;
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._view?.getWindowContainer() ?? null;
  }
  updateSlots(e, t) {
    if (!(!this._isInitialized || this._slots == null))
      for (let r of t ?? []) {
        let a = this._slots.getValue(r.slotId) ?? null;
        a?.update(r.figureString, r.gender, this.isSlotEnabled(a.id));
      }
  }
  get controller() {
    if (this._controller == null) throw new Error("Avatar editor is not available.");
    return this._controller;
  }
  get slots() {
    return this._slots?.getValues() ?? [];
  }
  init() {
    this._view?.dispose();
    this._view = new WardrobeView(this);
    this._controller?.handler?.getWardrobe();
    for (let e of this._slots?.getValues() ?? []) e.dispose();
    this._slots = new HabboMap();
    for (let e = 1; e <= this.availableSlots; e++)
      this._slots.add(e, new WardrobeSlot(this._view.slotTemplate, this.controller, e, this.isSlotEnabled(e)));
    this._isInitialized = true;
    this.updateView();
  }
  updateView() {
    this._view?.update();
  }
  isSlotEnabled(e) {
    return e <= 5
      ? (this.controller.manager.sessionData?.hasClub ?? false)
      : (this.controller.manager.sessionData?.hasVip ?? false);
  }
};
