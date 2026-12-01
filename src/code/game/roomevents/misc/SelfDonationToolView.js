var SelfDonationToolView = class SelfDonationToolView extends AbstractUbuntuWiredUI {
  static {
    __name(this, "SelfDonationToolView");
  }
  static MAX_AMOUNT = 500;
  _controller;
  _amountInputPreset;
  _itemSelectionSection;
  constructor(e, t) {
    super(e.roomEvents, t);
    this._controller = e;
    this._amountInputPreset = t.createNumberInput(new NumberInputParam(1, 1, SelfDonationToolView.MAX_AMOUNT, 80));
    let r = t.createSection(
      this.localization.getLocalization("selfdonation.amount", "Amount"),
      this._amountInputPreset,
    );
    this._itemSelectionSection = t.createItemTypeSelectionSection();
    this.footerPreset.saveButtonCaption = this.localization.getLocalization("selfdonation.donate", "Donate");
    this.footerPreset.splitterVisible = true;
    let a = t.createSimpleListView(true, [r, this._itemSelectionSection, this.footerPreset]);
    this.framePreset = t.createFramePreset([a], this.onCloseClicked);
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
