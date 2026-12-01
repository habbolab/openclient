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
  onEditStart(e) {
    let t = e.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let r = e.getBoolean(0);
    let a = e.getInt(1);
    let s = e.getInt(2);
    let o = e.getInt(3);
    let d = e.getInt(4);
    if (r) {
      if (s === 0) {
        t = WiredVariable.NO_VARIABLE_ID;
      } else {
        o = 1;
      }
    } else {
      t = WiredVariable.NO_VARIABLE_ID;
      o = 1;
    }
    this._enablePaymentCheckbox.get(0).selected = r;
    this._paymentType.selected = a;
    this._paymentAmountSection.init(e.wiredContext.roomVariablesList, t, d, s, o);
    let c = e.variableIds[1] ?? WiredVariable.NO_VARIABLE_ID;
    let f = e.getBoolean(5);
    let l = e.getInt(6);
    let b = e.getInt(7);
    let _ = e.getInt(8);
    let u = e.getInt(9);
    if (f) {
      if (b === 0) {
        c = WiredVariable.NO_VARIABLE_ID;
      } else {
        _ = 1;
      }
    } else {
      c = WiredVariable.NO_VARIABLE_ID;
      _ = 1;
    }
    this._enableRewardCheckbox.get(0).selected = f;
    this._rewardType.selected = l;
    this._rewardAmountSection.init(e.wiredContext.roomVariablesList, c, u, b, _);
    this.onPaymentSelectedChanged(0, r);
    this.onRewardSelectedChanged(0, f);
  }
  buildInputs(e, t, r) {
    let a = e.createUsageWarningSection("${wiredfurni.params.custom_contract.usage_warning}");
    this._paymentType = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.custom_contract.element_type_selection.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.custom_contract.element_type_selection.1}"),
      ],
      this.onPaymentTypeChanged,
      2,
    );
    let s = e.createSection("${wiredfurni.params.custom_contract.element_type_selection}", this._paymentType);
    this._paymentAmountSection = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.custom_contract.amount_selection}",
      1,
      1e5,
    );
    let o = e.createSimpleListView(true, [s, e.createSpacer(t.sectionSpacing), this._paymentAmountSection]);
    o.spacing = 0;
    let d = new CheckboxOptionParam("${wiredfurni.params.custom_contract.enable_payment}");
    d.extra2 = o;
    this._enablePaymentCheckbox = e.createCheckboxGroup([d], this.onPaymentSelectedChanged);
    let c = e.createSection(
      "${wiredfurni.params.custom_contract.payment}",
      this._enablePaymentCheckbox,
      SectionParam.COLLAPSED,
    );
    this._rewardType = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.custom_contract.element_type_selection.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.custom_contract.element_type_selection.1}"),
      ],
      this.onRewardTypeChanged,
      2,
    );
    let f = e.createSection("${wiredfurni.params.custom_contract.element_type_selection}", this._rewardType);
    this._rewardAmountSection = e.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      "${wiredfurni.params.custom_contract.amount_selection}",
      1,
      1e5,
    );
    let l = e.createSimpleListView(true, [f, e.createSpacer(t.sectionSpacing), this._rewardAmountSection]);
    l.spacing = 0;
    let b = new CheckboxOptionParam("${wiredfurni.params.custom_contract.enable_reward}");
    b.extra2 = l;
    this._enableRewardCheckbox = e.createCheckboxGroup([b], this.onRewardSelectedChanged);
    let _ = e.createSection(
      "${wiredfurni.params.custom_contract.reward}",
      this._enableRewardCheckbox,
      SectionParam.COLLAPSED,
    );
    r.addElements(a, c, _, e.createWrapperPreset(t.createSplitterView(), false));
  }
  get widthModifier() {
    return 1.2;
  }
  onEditInitialized() {
    this._paymentAmountSection.onEditInitialized();
    this._rewardAmountSection.onEditInitialized();
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && e === 0
      ? !this._enablePaymentCheckbox.get(0).selected
      : t === WiredInputSourcePicker.MERGED_SOURCE && e === 1
        ? !this._enableRewardCheckbox.get(0).selected
        : t === WiredInputSourcePicker.FURNI_SOURCE && e === 0
          ? !this._enablePaymentCheckbox.get(0).selected ||
            this._paymentType.selected !== TradeRequirementNode.TYPE_FURNI
          : t === WiredInputSourcePicker.FURNI_SOURCE && e === 1
            ? !this._enableRewardCheckbox.get(0).selected ||
              this._rewardType.selected !== TradeRequirementNode.TYPE_FURNI
            : false;
  }
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.merged.title.variables_reference_payment"
      : "wiredfurni.params.sources.merged.title.variables_reference_reward";
  }
  furniSelectionTitle(e) {
    return e === 0 ? "wiredfurni.params.sources.furni.title.payment" : "wiredfurni.params.sources.furni.title.reward";
  }
  mergedSelections() {
    return [
      [2, 0],
      [3, 1],
    ];
  }
  setMergedType(e, t) {
    if (e === 0) {
      this._paymentAmountSection.target = t;
    } else {
      this._rewardAmountSection.target = t;
    }
  }
  getMergedType(e) {
    return e === 0 ? this._paymentAmountSection.target : this._rewardAmountSection.target;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  onPaymentSelectedChanged = __name((e, t) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "onPaymentSelectedChanged");
  onRewardSelectedChanged = __name((e, t) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 1);
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "onRewardSelectedChanged");
  onPaymentTypeChanged = __name((e) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
  }, "onPaymentTypeChanged");
  onRewardTypeChanged = __name((e) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 1);
  }, "onRewardTypeChanged");
  get allowScrolling() {
    return true;
  }
};
