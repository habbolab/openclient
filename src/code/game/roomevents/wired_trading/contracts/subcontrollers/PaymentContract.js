var PaymentContract = class PaymentContract extends AbstractContract {
  static {
    __name(this, "PaymentContract");
  }
  static LAYOUT_TYPES = ["generic", "games"];
  _paymentModeGroup;
  _receiveTextInput;
  _requirementsEditor;
  _requirementsSection;
  _layoutTypeDropdown;
  constructor(wiredContractController, presetManager) {
    super(wiredContractController, presetManager);
    this._paymentModeGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredcontracts.payment_contract.mode.0}"),
        new RadioButtonParam(1, "${wiredcontracts.payment_contract.mode.1}"),
      ],
      this.onPaymentModeChange,
    );
    let section = presetManager.createSection("${wiredcontracts.payment_contract.mode}", this._paymentModeGroup);
    this._receiveTextInput = presetManager.createTextInput(new TextInputParam("", 60));
    let receiveTextSection = presetManager.createSection(
      "${wiredcontracts.payment_contract.receive_text}",
      this._receiveTextInput,
    );
    this._requirementsEditor = presetManager.createRuleListEditorPreset(
      wiredContractController.addEditContractElement.onEdit,
      wiredContractController.addEditContractElement.onAdd,
    );
    this._requirementsSection = presetManager.createSection(
      "${wiredcontracts.payment_requirements}",
      this._requirementsEditor,
    );
    let layoutOptions = [
      new ExpandableDropdownOption(0, "${wiredcontracts.payment_contract.layout_type.0}"),
      new ExpandableDropdownOption(1, "${wiredcontracts.payment_contract.layout_type.1}"),
    ];
    this._layoutTypeDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredcontracts.payment_contract.layout_type}", layoutOptions),
    );
    let layoutTypeSection = presetManager.createSection(
      "${wiredcontracts.payment_contract.layout_type}",
      this._layoutTypeDropdown,
      SectionParam.COLLAPSED,
    );
    this.framePreset = presetManager.createFramePreset(
      [section, receiveTextSection, this._requirementsSection, layoutTypeSection, this.footerPreset],
      this.onCloseClicked,
    );
    this.framePreset.resizeToWidth(262);
    this.framePreset.title = "${wiredcontracts.payment_contract.title}";
  }
  onPaymentModeChange = __name((paymentMode) => {
    this._requirementsSection.disabled = paymentMode !== WiredContractContentsMessageParser.PAYMENT_MODE_REQUIREMENTS;
  }, "onPaymentModeChange");
  createNewDefinitionFromUI() {
    return new TradeRequirementRulesDefinition(this._requirementsEditor.finalizeRules(), null);
  }
  show(wiredContractContentsMessageParser) {
    if (!(
      wiredContractContentsMessageParser.contractType !== this.contractType() ||
      wiredContractContentsMessageParser.definition?.youGiveRule == null
    )) {
      super.show(wiredContractContentsMessageParser);
      this._paymentModeGroup.selected = wiredContractContentsMessageParser.paymentMode;
      this._receiveTextInput.text = wiredContractContentsMessageParser.receiveText ?? "";
      this._layoutTypeDropdown.selectedId = PaymentContract.LAYOUT_TYPES.indexOf(
        wiredContractContentsMessageParser.layoutType ?? "",
      );
      this._requirementsEditor.rules = wiredContractContentsMessageParser.definition.youGiveRule;
      this.onPaymentModeChange(wiredContractContentsMessageParser.paymentMode);
      this._requirementsSection.updateDisabledState();
      this.showFrame();
    }
  }
  addContentsToComposer(contents) {
    super.addContentsToComposer(contents);
    contents.push(new Short(this._paymentModeGroup.selected));
    contents.push(this._receiveTextInput.text);
    let layoutIndex = this._layoutTypeDropdown.selectedId;
    if (layoutIndex < 0 || layoutIndex >= PaymentContract.LAYOUT_TYPES.length) {
      layoutIndex = 0;
    }
    contents.push(PaymentContract.LAYOUT_TYPES[layoutIndex]);
  }
  contractType() {
    return WiredContractContentsMessageParser.CONTRACT_TYPE_PAYMENT;
  }
  dispose() {
    if (!this.disposed) {
      this._paymentModeGroup = null;
      this._receiveTextInput = null;
      this._requirementsEditor = null;
      this._requirementsSection = null;
      this._layoutTypeDropdown = null;
      super.dispose();
    }
  }
};
