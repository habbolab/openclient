var VariableFxVariableOverrideRowPreset = class VariableFxVariableOverrideRowPreset extends WiredUIPreset {
  static {
    __name(this, "VariableFxVariableOverrideRowPreset");
  }
  static MINIMUM = 0;
  static MAXIMUM = 1;
  _kind = 0;
  _onChange = null;
  _sourceType = 0;
  _refreshing = false;
  _enabledCheckbox;
  _overrideVariablePicker;
  _sourceTypeSelector;
  _contentListView;
  setupPreset(e, t) {
    this._kind = e;
    this._onChange = t;
    this._sourceType = WiredInputSourcePicker.USER_SOURCE;
    this._overrideVariablePicker = this._presetManager.createVariablePicker(
      VariableFxVariableOverrideRowPreset.variableSelectionFilter,
      this.onVariablePicked,
    );
    this._sourceTypeSelector = this._presetManager.createSourceTypeSelector(
      new SourceTypeSelectorParam(
        VariableFxVariableOverrideRowPreset.sourceOptionsForType(this._sourceType),
        this,
        this._sourceType,
      ),
    );
    this._contentListView = this._presetManager.createSimpleListView(
      false,
      [this._overrideVariablePicker, this._sourceTypeSelector],
      true,
    );
    this._enabledCheckbox = this._presetManager.createCheckboxGroup(
      [new CheckboxOptionParam(VariableFxVariableOverrideRowPreset.labelForKind(e), 0, null, this._contentListView)],
      this.onCheckboxGroupChange,
    );
  }
  init(e, t) {
    this._refreshing = true;
    this._sourceType = this.overrideTarget(t);
    this._overrideVariablePicker.init(e, this.variableId(t), this._sourceType);
    this._sourceTypeSelector.reinit(
      VariableFxVariableOverrideRowPreset.sourceOptionsForType(t.sourceType),
      this._sourceType,
    );
    this._enabledCheckbox.get(0).selected = this.enabled(t);
    this._enabledCheckbox.get(0).updateDisabledState();
    this._refreshing = false;
  }
  applyToState(e, t = false) {
    if (this._kind === VariableFxVariableOverrideRowPreset.MINIMUM) {
      e.overrideMinEnabled = this._enabledCheckbox.get(0).selected;
      e.overrideMinTarget = this._sourceType;
      e.overrideMinVariableId = this.selectedVariableId(t);
    } else {
      e.overrideMaxEnabled = this._enabledCheckbox.get(0).selected;
      e.overrideMaxTarget = this._sourceType;
      e.overrideMaxVariableId = this.selectedVariableId(t);
    }
  }
  get sourceTypeValue() {
    return this._sourceType;
  }
  set sourceType(e) {
    this._sourceType = e;
    this._overrideVariablePicker.variableTarget = this._sourceType;
    this.notifyChanged();
  }
  selectedVariableId(e) {
    return e
      ? this._overrideVariablePicker.finalizeSelection
      : (this._overrideVariablePicker.selected?.variableId ?? "");
  }
  onVariablePicked = __name((e) => {
    this.notifyChanged();
  }, "onVariablePicked");
  onCheckboxGroupChange = __name((e, t) => {
    this.notifyChanged();
  }, "onCheckboxGroupChange");
  notifyChanged() {
    if (!this._refreshing) {
      this._onChange?.();
    }
  }
  enabled(e) {
    return this._kind === VariableFxVariableOverrideRowPreset.MINIMUM ? e.overrideMinEnabled : e.overrideMaxEnabled;
  }
  overrideTarget(e) {
    return this._kind === VariableFxVariableOverrideRowPreset.MINIMUM ? e.overrideMinTarget : e.overrideMaxTarget;
  }
  variableId(e) {
    return this._kind === VariableFxVariableOverrideRowPreset.MINIMUM
      ? e.overrideMinVariableId
      : e.overrideMaxVariableId;
  }
  static sourceOptionsForType(e) {
    return e === WiredInputSourcePicker.FURNI_SOURCE
      ? [WiredInputSourcePicker.FURNI_SOURCE, VariableExtraSourceTypes.GLOBAL_SOURCE]
      : [WiredInputSourcePicker.USER_SOURCE, VariableExtraSourceTypes.GLOBAL_SOURCE];
  }
  static labelForKind(e) {
    return e === this.MINIMUM
      ? "${wiredfurni.params.variablefx.advanced.override_min}"
      : "${wiredfurni.params.variablefx.advanced.override_max}";
  }
  static variableSelectionFilter(e) {
    return e.hasValue && !e.requiresExecutionContext;
  }
  get window() {
    return this._enabledCheckbox.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._enabledCheckbox.resizeToWidth(e);
  }
  get childPresets() {
    return [this._enabledCheckbox];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._onChange = null;
      this._enabledCheckbox = null;
      this._overrideVariablePicker = null;
      this._sourceTypeSelector = null;
      this._contentListView = null;
    }
  }
};
