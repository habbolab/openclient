var TradeContract = class extends AbstractContract {
  static {
    __name(this, "TradeContract");
  }
  _requirementsEditor;
  _rewardRuleEditor;
  constructor(e, t) {
    super(e, t);
    this._requirementsEditor = t.createRuleListEditorPreset(
      e.addEditContractElement.onEdit,
      e.addEditContractElement.onAdd,
    );
    let r = t.createSection("${wiredcontracts.payment_requirements}", this._requirementsEditor);
    this._rewardRuleEditor = t.createRuleEditorPreset(
      "${wiredcontracts.reward_rule}",
      e.addEditContractElement.onEdit,
      e.addEditContractElement.onAdd,
    );
    let a = t.createSection("${wiredcontracts.reward_requirements}", this._rewardRuleEditor);
    this.framePreset = t.createFramePreset([r, a, this.footerPreset], this.onCloseClicked);
    this.framePreset.resizeToWidth(262);
    this.framePreset.title = "${wiredcontracts.trade_contract.title}";
  }
  createNewDefinitionFromUI() {
    return new TradeRequirementRulesDefinition(
      this._requirementsEditor.finalizeRules(),
      this._rewardRuleEditor.finalizeRule(),
    );
  }
  show(e) {
    if (!(
      e.contractType !== this.contractType() ||
      e.definition?.youGiveRule == null ||
      e.definition.youGetRule == null
    )) {
      super.show(e);
      this._requirementsEditor.rules = e.definition.youGiveRule;
      this._rewardRuleEditor.rule = e.definition.youGetRule;
      this.showFrame();
    }
  }
  contractType() {
    return WiredContractContentsMessageParser.CONTRACT_TYPE_TRADE;
  }
  dispose() {
    if (!this.disposed) {
      this._requirementsEditor = null;
      this._rewardRuleEditor = null;
      super.dispose();
    }
  }
};
