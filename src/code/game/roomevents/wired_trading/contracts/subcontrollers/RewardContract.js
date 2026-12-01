var RewardContract = class extends AbstractContract {
  static {
    __name(this, "RewardContract");
  }
  _rewardRuleEditor;
  _earningsCategoryDropdown;
  _earningsCategorySection;
  _rewardText;
  _showByDefault;
  constructor(e, t) {
    super(e, t);
    this._rewardRuleEditor = t.createRuleEditorPreset(
      "${wiredcontracts.reward_rule}",
      e.addEditContractElement.onEdit,
      e.addEditContractElement.onAdd,
      null,
      this.onRulesChange,
    );
    let r = t.createSection("${wiredcontracts.reward_requirements}", this._rewardRuleEditor);
    this._rewardText = t.createTextArea(
      new TextAreaParam(52, -1, 3, -1, 200, "", "${wiredcontracts.reward_contract.reward_popup.text.tooltip}"),
    );
    this._showByDefault = t.createCheckboxGroup([
      new CheckboxOptionParam("${wiredcontracts.reward_contract.reward_popup.show_by_default}"),
    ]);
    let a = t.createSimpleListView(true, [this._rewardText, this._showByDefault]);
    let s = t.createSection("${wiredcontracts.reward_contract.reward_popup}", a);
    let o = [
      new ExpandableDropdownOption(11, "${wiredfurni.params.earnings_category.11}"),
      new ExpandableDropdownOption(13, "${wiredfurni.params.earnings_category.13}"),
    ];
    this._earningsCategoryDropdown = t.createDropdown(
      new DropdownParam("${wiredcontracts.reward_contract.earnings_category}", o),
    );
    this._earningsCategorySection = t.createSection(
      "${wiredcontracts.reward_contract.earnings_category}",
      this._earningsCategoryDropdown,
      SectionParam.COLLAPSED,
    );
    this.framePreset = t.createFramePreset(
      [r, s, this._earningsCategorySection, this.footerPreset],
      this.onCloseClicked,
    );
    this.framePreset.resizeToWidth(262);
    this.framePreset.title = "${wiredcontracts.reward_contract.title}";
  }
  onRulesChange = __name(() => {
    this._earningsCategorySection.disabled = !this.hasCreditNode();
  }, "onRulesChange");
  hasCreditNode() {
    let e = this._rewardRuleEditor.finalizeRule();
    for (let t of e.nodes) if (t.type === TradeRequirementNode.TYPE_COIN) return true;
    return false;
  }
  createNewDefinitionFromUI() {
    return new TradeRequirementRulesDefinition(null, this._rewardRuleEditor.finalizeRule());
  }
  show(e) {
    if (!(e.contractType !== this.contractType() || e.definition?.youGetRule == null)) {
      super.show(e);
      this._rewardRuleEditor.rule = e.definition.youGetRule;
      this._showByDefault.get(0).selected = e.showDialog;
      this._earningsCategoryDropdown.selectedId = e.rewardCategory;
      this._rewardText.text = e.rewardText ?? "";
      this.showFrame();
    }
  }
  addContentsToComposer(e) {
    super.addContentsToComposer(e);
    e.push(new Short(this._earningsCategoryDropdown.selectedId));
    e.push(this._showByDefault.get(0).selected);
    e.push(this._rewardText.text);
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
