var AbstractContract = class extends AbstractUbuntuWiredUI {
  static {
    __name(this, "AbstractContract");
  }
  _contractId = -1;
  _parentController;
  constructor(parentController, presetManager) {
    super(parentController.roomEvents, presetManager);
    this._parentController = parentController;
  }
  get isBoundToParentRect() {
    return true;
  }
  get contractId() {
    return this._contractId;
  }
  set contractId(contractId) {
    this._contractId = contractId;
  }
  get parentController() {
    return this._parentController;
  }
  onSaveClicked = __name(() => {
    this.parentController.saveContract(this);
  }, "onSaveClicked");
  hideFrame() {
    if (this.isShowing()) {
      this.parentController.cacheWindowLocation(this.window);
      this.parentController.addEditContractElement.hide();
    }
    super.hideFrame();
  }
  show(wiredContractContentsMessageParser) {
    this.contractId = wiredContractContentsMessageParser.contractId;
    this.footerPreset.saveButtonDisabled = !this.roomEvents.wiredMenu.hasWritePermission;
  }
  createNewDefinitionFromUI() {
    return null;
  }
  addContentsToComposer(contents) {
    contents.push(this.contractId);
    contents.push(new Short(this.contractType()));
    this.createNewDefinitionFromUI().addToComposer(contents);
  }
  contractType() {
    return 0;
  }
  validate() {
    return null;
  }
  dispose() {
    if (!this.disposed) {
      this._parentController = null;
      super.dispose();
    }
  }
};
