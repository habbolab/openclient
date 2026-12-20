var TradeContract = class extends AbstractContract {
  static {
    __name(this, "TradeContract");
  }
  _requirementsEditor;
  _rewardRuleEditor;
  constructor(wiredContractController, presetManager) {
    super(wiredContractController, presetManager);
    this._requirementsEditor = presetManager.createRuleListEditorPreset(
      wiredContractController.addEditContractElement.onEdit,
      wiredContractController.addEditContractElement.onAdd,
    );
    let section = presetManager.createSection("${wiredcontracts.payment_requirements}", this._requirementsEditor);
    this._rewardRuleEditor = presetManager.createRuleEditorPreset(
      "${wiredcontracts.reward_rule}",
      wiredContractController.addEditContractElement.onEdit,
      wiredContractController.addEditContractElement.onAdd,
    );
    let rewardRequirementsSection = presetManager.createSection(
      "${wiredcontracts.reward_requirements}",
      this._rewardRuleEditor,
    );
    this.framePreset = presetManager.createFramePreset(
      [section, rewardRequirementsSection, this.footerPreset],
      this.onCloseClicked,
    );
    this.framePreset.resizeToWidth(262);
    this.framePreset.title = "${wiredcontracts.trade_contract.title}";
  }
  createNewDefinitionFromUI() {
    return new TradeRequirementRulesDefinition(
      this._requirementsEditor.finalizeRules(),
      this._rewardRuleEditor.finalizeRule(),
    );
  }
  show(wiredContractContentsMessageParser) {
    if (!(
      wiredContractContentsMessageParser.contractType !== this.contractType() ||
      wiredContractContentsMessageParser.definition?.youGiveRule == null ||
      wiredContractContentsMessageParser.definition.youGetRule == null
    )) {
      super.show(wiredContractContentsMessageParser);
      this._requirementsEditor.rules = wiredContractContentsMessageParser.definition.youGiveRule;
      this._rewardRuleEditor.rule = wiredContractContentsMessageParser.definition.youGetRule;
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
