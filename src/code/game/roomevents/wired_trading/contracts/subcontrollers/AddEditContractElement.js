var AddEditContractElement = class AddEditContractElement extends AbstractUbuntuWiredUI {
  static {
    __name(this, "AddEditContractElement");
  }
  static MAX_COINS = 1e5;
  static MAX_FURNI = 500;
  _parentController;
  _elementTypeGroup;
  _amountInputPreset;
  _itemSelectionSection;
  _isEditMode = false;
  _targetRuleEditor = null;
  _editedNodeId = -1;
  constructor(parentController, presetManager) {
    super(parentController.roomEvents, presetManager);
    this._parentController = parentController;
    this._elementTypeGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredcontracts.element.type.0}"),
        new RadioButtonParam(1, "${wiredcontracts.element.type.1}"),
      ],
      this.onElementTypeChange,
    );
    let section = presetManager.createSection("${wiredcontracts.element.type}", this._elementTypeGroup);
    this._amountInputPreset = presetManager.createNumberInput(
      new NumberInputParam(1, 1, AddEditContractElement.MAX_COINS, 80),
    );
    let amountSection = presetManager.createSection("${wiredcontracts.element.amount}", this._amountInputPreset);
    let horizontalSectionListPreset = presetManager.createHorizontalSectionListPreset([section, amountSection]);
    this._itemSelectionSection = presetManager.createItemTypeSelectionSection();
    this.framePreset = presetManager.createFramePreset(
      [horizontalSectionListPreset, this._itemSelectionSection, this.footerPreset],
      this.onCloseClicked,
    );
    this.framePreset.resizeToWidth(420);
  }
  get isRememberLocation() {
    return true;
  }
  get isBoundToParentRect() {
    return true;
  }
  get xOffsetFromCenter() {
    return 375;
  }
  onElementTypeChange = __name((elementType) => {
    this._itemSelectionSection.disabled = elementType !== TradeRequirementNode.TYPE_FURNI;
  }, "onElementTypeChange");
  set isEditMode(isEditMode) {
    this._isEditMode = isEditMode;
    this.framePreset.title = this._isEditMode
      ? "${wiredcontracts.edit_element.title}"
      : "${wiredcontracts.add_element.title}";
  }
  onEdit = __name((targetRuleEditor, editedNodeId, node) => {
    this.isEditMode = true;
    this._targetRuleEditor = targetRuleEditor;
    this._editedNodeId = editedNodeId;
    this.footerPreset.saveButtonDisabled = !this.roomEvents.wiredMenu.hasWritePermission;
    this._itemSelectionSection.resetInteractions();
    this._itemSelectionSection.selectedItem = node.itemType;
    this._elementTypeGroup.selected = node.type;
    this._amountInputPreset.value = node.amount;
    this.onElementTypeChange(node.type);
    this.showFrame();
  }, "onEdit");
  onAdd = __name((targetRuleEditor) => {
    this.isEditMode = false;
    this._targetRuleEditor = targetRuleEditor;
    this._editedNodeId = -1;
    this.footerPreset.saveButtonDisabled = !this.roomEvents.wiredMenu.hasWritePermission;
    this._itemSelectionSection.resetInteractions();
    this._itemSelectionSection.selectedItem = null;
    this._elementTypeGroup.selected = TradeRequirementNode.TYPE_COIN;
    this._amountInputPreset.value = 1;
    this.onElementTypeChange(TradeRequirementNode.TYPE_COIN);
    this.showFrame();
  }, "onAdd");
  createNode() {
    return new TradeRequirementNode(
      this._elementTypeGroup.selected,
      this._amountInputPreset.value,
      this._elementTypeGroup.selected === TradeRequirementNode.TYPE_FURNI
        ? this._itemSelectionSection.selectedItem
        : null,
    );
  }
  onSaveClicked = __name(() => {
    let validationError = this.validate();
    if (validationError != null) {
      this.roomEvents.windowManager.alert("${wiredfurni.error.title}", validationError, 0, null);
      return;
    }
    if (this._isEditMode) {
      this._targetRuleEditor.updateNode(this._editedNodeId, this.createNode());
    } else {
      this._targetRuleEditor.addNode(this.createNode());
    }
    this._targetRuleEditor = null;
    this._editedNodeId = -1;
    this.hideFrame();
  }, "onSaveClicked");
  validate() {
    if (
      this._elementTypeGroup.selected === TradeRequirementNode.TYPE_FURNI &&
      this._amountInputPreset.value > AddEditContractElement.MAX_FURNI
    )
      return this.localization.getLocalizationWithParams(
        "wiredcontracts.element.too_many_items",
        "",
        "amount",
        `${AddEditContractElement.MAX_FURNI}`,
      );
    if (this._elementTypeGroup.selected === TradeRequirementNode.TYPE_FURNI) {
      let furniDataForSelectedItem = this._itemSelectionSection.furniDataForSelectedItem;
      if (furniDataForSelectedItem == null || !furniDataForSelectedItem.tradeable)
        return "${wiredcontracts.element.item_not_allowed}";
    }
    return null;
  }
  dispose() {
    if (!this.disposed) {
      this._elementTypeGroup = null;
      this._amountInputPreset = null;
      this._itemSelectionSection = null;
      this._targetRuleEditor = null;
      this._parentController = null;
      super.dispose();
    }
  }
};
