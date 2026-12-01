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
  constructor(e, t) {
    super(e, t);
    this._paymentModeGroup = t.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredcontracts.payment_contract.mode.0}"),
        new RadioButtonParam(1, "${wiredcontracts.payment_contract.mode.1}"),
      ],
      this.onPaymentModeChange,
    );
    let r = t.createSection("${wiredcontracts.payment_contract.mode}", this._paymentModeGroup);
    this._receiveTextInput = t.createTextInput(new TextInputParam("", 60));
    let a = t.createSection("${wiredcontracts.payment_contract.receive_text}", this._receiveTextInput);
    this._requirementsEditor = t.createRuleListEditorPreset(
      e.addEditContractElement.onEdit,
      e.addEditContractElement.onAdd,
    );
    this._requirementsSection = t.createSection("${wiredcontracts.payment_requirements}", this._requirementsEditor);
    let s = [
      new ExpandableDropdownOption(0, "${wiredcontracts.payment_contract.layout_type.0}"),
      new ExpandableDropdownOption(1, "${wiredcontracts.payment_contract.layout_type.1}"),
    ];
    this._layoutTypeDropdown = t.createDropdown(new DropdownParam("${wiredcontracts.payment_contract.layout_type}", s));
    let o = t.createSection(
      "${wiredcontracts.payment_contract.layout_type}",
      this._layoutTypeDropdown,
      SectionParam.COLLAPSED,
    );
    this.framePreset = t.createFramePreset(
      [r, a, this._requirementsSection, o, this.footerPreset],
      this.onCloseClicked,
    );
    this.framePreset.resizeToWidth(262);
    this.framePreset.title = "${wiredcontracts.payment_contract.title}";
  }
  onPaymentModeChange = __name((e) => {
    this._requirementsSection.disabled = e !== WiredContractContentsMessageParser.PAYMENT_MODE_REQUIREMENTS;
  }, "onPaymentModeChange");
  createNewDefinitionFromUI() {
    return new TradeRequirementRulesDefinition(this._requirementsEditor.finalizeRules(), null);
  }
  show(e) {
    if (!(e.contractType !== this.contractType() || e.definition?.youGiveRule == null)) {
      super.show(e);
      this._paymentModeGroup.selected = e.paymentMode;
      this._receiveTextInput.text = e.receiveText ?? "";
      this._layoutTypeDropdown.selectedId = PaymentContract.LAYOUT_TYPES.indexOf(e.layoutType ?? "");
      this._requirementsEditor.rules = e.definition.youGiveRule;
      this.onPaymentModeChange(e.paymentMode);
      this._requirementsSection.updateDisabledState();
      this.showFrame();
    }
  }
  addContentsToComposer(e) {
    super.addContentsToComposer(e);
    e.push(new Short(this._paymentModeGroup.selected));
    e.push(this._receiveTextInput.text);
    let t = this._layoutTypeDropdown.selectedId;
    if (t < 0 || t >= PaymentContract.LAYOUT_TYPES.length) {
      t = 0;
    }
    e.push(PaymentContract.LAYOUT_TYPES[t]);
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
