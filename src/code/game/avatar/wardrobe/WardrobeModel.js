var WardrobeModel = class {
  static {
    __name(this, "WardrobeModel");
  }
  _controller;
  _view = null;
  _slots = null;
  _isInitialized = false;
  constructor(controller) {
    this._controller = controller;
  }
  get availableSlots() {
    return this.controller.manager.getInteger("avatareditor.wardrobe.slots", 10);
  }
  dispose() {
    this._controller = null;
    for (let slot of this._slots?.getValues() ?? []) slot.dispose();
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
  updateSlots(state, outfits) {
    if (!(!this._isInitialized || this._slots == null))
      for (let outfit of outfits ?? []) {
        let value = this._slots.getValue(outfit.slotId) ?? null;
        value?.update(outfit.figureString, outfit.gender, this.isSlotEnabled(value.id));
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
    for (let slot of this._slots?.getValues() ?? []) slot.dispose();
    this._slots = new HabboMap();
    for (let i = 1; i <= this.availableSlots; i++)
      this._slots.add(i, new WardrobeSlot(this._view.slotTemplate, this.controller, i, this.isSlotEnabled(i)));
    this._isInitialized = true;
    this.updateView();
  }
  updateView() {
    this._view?.update();
  }
  isSlotEnabled(slotId) {
    return slotId <= 5
      ? (this.controller.manager.sessionData?.hasClub ?? false)
      : (this.controller.manager.sessionData?.hasVip ?? false);
  }
};
