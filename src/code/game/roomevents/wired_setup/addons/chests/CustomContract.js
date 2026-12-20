var CustomContract = class extends DefaultAddonType {
  static {
    __name(this, "CustomContract");
  }
  _enablePaymentCheckbox = null;
  _paymentType = null;
  _paymentAmountSection = null;
  _enableRewardCheckbox = null;
  _rewardType = null;
  _rewardAmountSection = null;
  get code() {
    return AddonCodes.CUSTOM_CONTRACT;
  }
  readIntParamsFromForm() {
    return [
      this._enablePaymentCheckbox.get(0).selected ? 1 : 0,
      this._paymentType.selected,
      this._paymentAmountSection.option,
      this._paymentAmountSection.numberValue,
      this._paymentAmountSection.target,
      this._enableRewardCheckbox.get(0).selected ? 1 : 0,
      this._rewardType.selected,
      this._rewardAmountSection.option,
      this._rewardAmountSection.numberValue,
      this._rewardAmountSection.target,
    ];
  }
  readVariableIdsFromForm() {
    return [this._paymentAmountSection.finalizeSelection, this._rewardAmountSection.finalizeSelection];
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  onEditStart(triggerable) {
    let paymentVariableId = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let boolean = triggerable.getBoolean(0);
    let int = triggerable.getInt(1);
    let paymentOption = triggerable.getInt(2);
    let paymentNumberValue = triggerable.getInt(3);
    let paymentTarget = triggerable.getInt(4);
    if (boolean) {
      if (paymentOption === 0) {
        paymentVariableId = WiredVariable.NO_VARIABLE_ID;
      } else {
        paymentNumberValue = 1;
      }
    } else {
      paymentVariableId = WiredVariable.NO_VARIABLE_ID;
      paymentNumberValue = 1;
    }
    this._enablePaymentCheckbox.get(0).selected = boolean;
    this._paymentType.selected = int;
    this._paymentAmountSection.init(
      triggerable.wiredContext.roomVariablesList,
      paymentVariableId,
      paymentTarget,
      paymentOption,
      paymentNumberValue,
    );
    let rewardVariableId = triggerable.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    let rewardEnabled = triggerable.getBoolean(5);
    let rewardType = triggerable.getInt(6);
    let rewardOption = triggerable.getInt(7);
    let rewardNumberValue = triggerable.getInt(8);
    let rewardTarget = triggerable.getInt(9);
    if (rewardEnabled) {
      if (rewardOption === 0) {
        rewardVariableId = WiredVariable.NO_VARIABLE_ID;
      } else {
        rewardNumberValue = 1;
      }
    } else {
      rewardVariableId = WiredVariable.NO_VARIABLE_ID;
      rewardNumberValue = 1;
    }
    this._enableRewardCheckbox.get(0).selected = rewardEnabled;
    this._rewardType.selected = rewardType;
    this._rewardAmountSection.init(
      triggerable.wiredContext.roomVariablesList,
      rewardVariableId,
      rewardTarget,
      rewardOption,
      rewardNumberValue,
    );
    this.onPaymentSelectedChanged(0, boolean);
    this.onRewardSelectedChanged(0, rewardEnabled);
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageWarningSection = presetManager.createUsageWarningSection(
      "${wiredfurni.params.custom_contract.usage_warning}",
    );
    this._paymentType = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.custom_contract.element_type_selection.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.custom_contract.element_type_selection.1}"),
      ],
      this.onPaymentTypeChanged,
      2,
    );
    let section = presetManager.createSection(
      "${wiredfurni.params.custom_contract.element_type_selection}",
      this._paymentType,
    );
    this._paymentAmountSection = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.custom_contract.amount_selection}",
      1,
      1e5,
    );
    let simpleListView = presetManager.createSimpleListView(true, [
      section,
      presetManager.createSpacer(wiredStyle.sectionSpacing),
      this._paymentAmountSection,
    ]);
    simpleListView.spacing = 0;
    let checkboxOptionParam = new CheckboxOptionParam("${wiredfurni.params.custom_contract.enable_payment}");
    checkboxOptionParam.extra2 = simpleListView;
    this._enablePaymentCheckbox = presetManager.createCheckboxGroup(
      [checkboxOptionParam],
      this.onPaymentSelectedChanged,
    );
    let paymentSection = presetManager.createSection(
      "${wiredfurni.params.custom_contract.payment}",
      this._enablePaymentCheckbox,
      SectionParam.COLLAPSED,
    );
    this._rewardType = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.custom_contract.element_type_selection.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.custom_contract.element_type_selection.1}"),
      ],
      this.onRewardTypeChanged,
      2,
    );
    let rewardTypeSection = presetManager.createSection(
      "${wiredfurni.params.custom_contract.element_type_selection}",
      this._rewardType,
    );
    this._rewardAmountSection = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      "${wiredfurni.params.custom_contract.amount_selection}",
      1,
      1e5,
    );
    let rewardListView = presetManager.createSimpleListView(true, [
      rewardTypeSection,
      presetManager.createSpacer(wiredStyle.sectionSpacing),
      this._rewardAmountSection,
    ]);
    rewardListView.spacing = 0;
    let rewardCheckbox = new CheckboxOptionParam("${wiredfurni.params.custom_contract.enable_reward}");
    rewardCheckbox.extra2 = rewardListView;
    this._enableRewardCheckbox = presetManager.createCheckboxGroup([rewardCheckbox], this.onRewardSelectedChanged);
    let rewardSection = presetManager.createSection(
      "${wiredfurni.params.custom_contract.reward}",
      this._enableRewardCheckbox,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(
      usageWarningSection,
      paymentSection,
      rewardSection,
      presetManager.createWrapperPreset(wiredStyle.createSplitterView(), false),
    );
  }
  get widthModifier() {
    return 1.2;
  }
  onEditInitialized() {
    this._paymentAmountSection.onEditInitialized();
    this._rewardAmountSection.onEditInitialized();
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE && selectionIndex === 0
      ? !this._enablePaymentCheckbox.get(0).selected
      : sourceType === WiredInputSourcePicker.MERGED_SOURCE && selectionIndex === 1
        ? !this._enableRewardCheckbox.get(0).selected
        : sourceType === WiredInputSourcePicker.FURNI_SOURCE && selectionIndex === 0
          ? !this._enablePaymentCheckbox.get(0).selected ||
            this._paymentType.selected !== TradeRequirementNode.TYPE_FURNI
          : sourceType === WiredInputSourcePicker.FURNI_SOURCE && selectionIndex === 1
            ? !this._enableRewardCheckbox.get(0).selected ||
              this._rewardType.selected !== TradeRequirementNode.TYPE_FURNI
            : false;
  }
  mergedSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.merged.title.variables_reference_payment"
      : "wiredfurni.params.sources.merged.title.variables_reference_reward";
  }
  furniSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.furni.title.payment"
      : "wiredfurni.params.sources.furni.title.reward";
  }
  mergedSelections() {
    return [
      [2, 0],
      [3, 1],
    ];
  }
  setMergedType(selectionIndex, target) {
    if (selectionIndex === 0) {
      this._paymentAmountSection.target = target;
    } else {
      this._rewardAmountSection.target = target;
    }
  }
  getMergedType(selectionIndex) {
    return selectionIndex === 0 ? this._paymentAmountSection.target : this._rewardAmountSection.target;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  onPaymentSelectedChanged = __name((optionId, selected) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "onPaymentSelectedChanged");
  onRewardSelectedChanged = __name((optionId, selected) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 1);
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onRewardSelectedChanged");
  onPaymentTypeChanged = __name((optionId) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
  }, "onPaymentTypeChanged");
  onRewardTypeChanged = __name((optionId) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 1);
  }, "onRewardTypeChanged");
  get allowScrolling() {
    return true;
  }
};
