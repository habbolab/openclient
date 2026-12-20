var SelfDonationToolView = class SelfDonationToolView extends AbstractUbuntuWiredUI {
  static {
    __name(this, "SelfDonationToolView");
  }
  static MAX_AMOUNT = 500;
  _controller;
  _amountInputPreset;
  _itemSelectionSection;
  constructor(controller, presetManager) {
    super(controller.roomEvents, presetManager);
    this._controller = controller;
    this._amountInputPreset = presetManager.createNumberInput(
      new NumberInputParam(1, 1, SelfDonationToolView.MAX_AMOUNT, 80),
    );
    let section = presetManager.createSection(
      this.localization.getLocalization("selfdonation.amount", "Amount"),
      this._amountInputPreset,
    );
    this._itemSelectionSection = presetManager.createItemTypeSelectionSection();
    this.footerPreset.saveButtonCaption = this.localization.getLocalization("selfdonation.donate", "Donate");
    this.footerPreset.splitterVisible = true;
    let simpleListView = presetManager.createSimpleListView(true, [
      section,
      this._itemSelectionSection,
      this.footerPreset,
    ]);
    this.framePreset = presetManager.createFramePreset([simpleListView], this.onCloseClicked);
    this.framePreset.resizeToWidth(420);
    this.framePreset.title = this.localization.getLocalization("selfdonation.title", "Sandbox donation tool");
  }
  get isBoundToParentRect() {
    return true;
  }
  showTool() {
    this._amountInputPreset.value = 1;
    this._itemSelectionSection.resetInteractions();
    this.showFrame();
  }
  onSaveClicked = __name(() => {
    this._controller.onDonate(this._itemSelectionSection.selectedItem, this._amountInputPreset.value);
  }, "onSaveClicked");
  dispose() {
    if (!this.disposed) {
      this._controller = null;
      this._amountInputPreset = null;
      this._itemSelectionSection = null;
      super.dispose();
    }
  }
};
