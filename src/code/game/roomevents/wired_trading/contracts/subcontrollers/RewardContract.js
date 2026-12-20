var RewardContract = class extends AbstractContract {
  static {
    __name(this, "RewardContract");
  }
  _rewardRuleEditor;
  _earningsCategoryDropdown;
  _earningsCategorySection;
  _rewardText;
  _showByDefault;
  constructor(wiredContractController, presetManager) {
    super(wiredContractController, presetManager);
    this._rewardRuleEditor = presetManager.createRuleEditorPreset(
      "${wiredcontracts.reward_rule}",
      wiredContractController.addEditContractElement.onEdit,
      wiredContractController.addEditContractElement.onAdd,
      null,
      this.onRulesChange,
    );
    let section = presetManager.createSection("${wiredcontracts.reward_requirements}", this._rewardRuleEditor);
    this._rewardText = presetManager.createTextArea(
      new TextAreaParam(52, -1, 3, -1, 200, "", "${wiredcontracts.reward_contract.reward_popup.text.tooltip}"),
    );
    this._showByDefault = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredcontracts.reward_contract.reward_popup.show_by_default}"),
    ]);
    let simpleListView = presetManager.createSimpleListView(true, [this._rewardText, this._showByDefault]);
    let rewardPopupSection = presetManager.createSection(
      "${wiredcontracts.reward_contract.reward_popup}",
      simpleListView,
    );
    let categoryOptions = [
      new ExpandableDropdownOption(11, "${wiredfurni.params.earnings_category.11}"),
      new ExpandableDropdownOption(13, "${wiredfurni.params.earnings_category.13}"),
    ];
    this._earningsCategoryDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredcontracts.reward_contract.earnings_category}", categoryOptions),
    );
    this._earningsCategorySection = presetManager.createSection(
      "${wiredcontracts.reward_contract.earnings_category}",
      this._earningsCategoryDropdown,
      SectionParam.COLLAPSED,
    );
    this.framePreset = presetManager.createFramePreset(
      [section, rewardPopupSection, this._earningsCategorySection, this.footerPreset],
      this.onCloseClicked,
    );
    this.framePreset.resizeToWidth(262);
    this.framePreset.title = "${wiredcontracts.reward_contract.title}";
  }
  onRulesChange = __name(() => {
    this._earningsCategorySection.disabled = !this.hasCreditNode();
  }, "onRulesChange");
  hasCreditNode() {
    let rule = this._rewardRuleEditor.finalizeRule();
    for (let node of rule.nodes) if (node.type === TradeRequirementNode.TYPE_COIN) return true;
    return false;
  }
  createNewDefinitionFromUI() {
    return new TradeRequirementRulesDefinition(null, this._rewardRuleEditor.finalizeRule());
  }
  show(wiredContractContentsMessageParser) {
    if (!(
      wiredContractContentsMessageParser.contractType !== this.contractType() ||
      wiredContractContentsMessageParser.definition?.youGetRule == null
    )) {
      super.show(wiredContractContentsMessageParser);
      this._rewardRuleEditor.rule = wiredContractContentsMessageParser.definition.youGetRule;
      this._showByDefault.get(0).selected = wiredContractContentsMessageParser.showDialog;
      this._earningsCategoryDropdown.selectedId = wiredContractContentsMessageParser.rewardCategory;
      this._rewardText.text = wiredContractContentsMessageParser.rewardText ?? "";
      this.showFrame();
    }
  }
  addContentsToComposer(contents) {
    super.addContentsToComposer(contents);
    contents.push(new Short(this._earningsCategoryDropdown.selectedId));
    contents.push(this._showByDefault.get(0).selected);
    contents.push(this._rewardText.text);
  }
  contractType() {
    return WiredContractContentsMessageParser.CONTRACT_TYPE_REWARD;
  }
  dispose() {
    if (!this.disposed) {
      this._rewardRuleEditor = null;
      this._earningsCategoryDropdown = null;
      this._earningsCategorySection = null;
      this._rewardText = null;
      this._showByDefault = null;
      super.dispose();
    }
  }
};
