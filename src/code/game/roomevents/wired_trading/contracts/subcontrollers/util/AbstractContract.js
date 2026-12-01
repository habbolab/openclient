var AbstractContract = class extends AbstractUbuntuWiredUI {
  static {
    __name(this, "AbstractContract");
  }
  _contractId = -1;
  _parentController;
  constructor(e, t) {
    super(e.roomEvents, t);
    this._parentController = e;
  }
  get isBoundToParentRect() {
    return true;
  }
  get contractId() {
    return this._contractId;
  }
  set contractId(e) {
    this._contractId = e;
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
  show(e) {
    this.contractId = e.contractId;
    this.footerPreset.saveButtonDisabled = !this.roomEvents.wiredMenu.hasWritePermission;
  }
  createNewDefinitionFromUI() {
    return null;
  }
  addContentsToComposer(e) {
    e.push(this.contractId);
    e.push(new Short(this.contractType()));
    this.createNewDefinitionFromUI().addToComposer(e);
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
