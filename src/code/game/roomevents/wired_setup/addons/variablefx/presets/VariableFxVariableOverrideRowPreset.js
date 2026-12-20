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
  setupPreset(kind, onChange) {
    this._kind = kind;
    this._onChange = onChange;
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
      [new CheckboxOptionParam(VariableFxVariableOverrideRowPreset.labelForKind(kind), 0, null, this._contentListView)],
      this.onCheckboxGroupChange,
    );
  }
  init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, variableFxEditorState) {
    this._refreshing = true;
    this._sourceType = this.overrideTarget(variableFxEditorState);
    this._overrideVariablePicker.init(
      unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
      this.variableId(variableFxEditorState),
      this._sourceType,
    );
    this._sourceTypeSelector.reinit(
      VariableFxVariableOverrideRowPreset.sourceOptionsForType(variableFxEditorState.sourceType),
      this._sourceType,
    );
    this._enabledCheckbox.get(0).selected = this.enabled(variableFxEditorState);
    this._enabledCheckbox.get(0).updateDisabledState();
    this._refreshing = false;
  }
  applyToState(variableFxEditorState, finalize = false) {
    if (this._kind === VariableFxVariableOverrideRowPreset.MINIMUM) {
      variableFxEditorState.overrideMinEnabled = this._enabledCheckbox.get(0).selected;
      variableFxEditorState.overrideMinTarget = this._sourceType;
      variableFxEditorState.overrideMinVariableId = this.selectedVariableId(finalize);
    } else {
      variableFxEditorState.overrideMaxEnabled = this._enabledCheckbox.get(0).selected;
      variableFxEditorState.overrideMaxTarget = this._sourceType;
      variableFxEditorState.overrideMaxVariableId = this.selectedVariableId(finalize);
    }
  }
  get sourceTypeValue() {
    return this._sourceType;
  }
  set sourceType(sourceType) {
    this._sourceType = sourceType;
    this._overrideVariablePicker.variableTarget = this._sourceType;
    this.notifyChanged();
  }
  selectedVariableId(finalize) {
    return finalize
      ? this._overrideVariablePicker.finalizeSelection
      : (this._overrideVariablePicker.selected?.variableId ?? "");
  }
  onVariablePicked = __name((event) => {
    this.notifyChanged();
  }, "onVariablePicked");
  onCheckboxGroupChange = __name((checkboxId, selected) => {
    this.notifyChanged();
  }, "onCheckboxGroupChange");
  notifyChanged() {
    if (!this._refreshing) {
      this._onChange?.();
    }
  }
  enabled(variableFxEditorState) {
    return this._kind === VariableFxVariableOverrideRowPreset.MINIMUM
      ? variableFxEditorState.overrideMinEnabled
      : variableFxEditorState.overrideMaxEnabled;
  }
  overrideTarget(variableFxEditorState) {
    return this._kind === VariableFxVariableOverrideRowPreset.MINIMUM
      ? variableFxEditorState.overrideMinTarget
      : variableFxEditorState.overrideMaxTarget;
  }
  variableId(variableFxEditorState) {
    return this._kind === VariableFxVariableOverrideRowPreset.MINIMUM
      ? variableFxEditorState.overrideMinVariableId
      : variableFxEditorState.overrideMaxVariableId;
  }
  static sourceOptionsForType(sourceType) {
    return sourceType === WiredInputSourcePicker.FURNI_SOURCE
      ? [WiredInputSourcePicker.FURNI_SOURCE, VariableExtraSourceTypes.GLOBAL_SOURCE]
      : [WiredInputSourcePicker.USER_SOURCE, VariableExtraSourceTypes.GLOBAL_SOURCE];
  }
  static labelForKind(kind) {
    return kind === this.MINIMUM
      ? "${wiredfurni.params.variablefx.advanced.override_min}"
      : "${wiredfurni.params.variablefx.advanced.override_max}";
  }
  static variableSelectionFilter(wiredVariable) {
    return wiredVariable.hasValue && !wiredVariable.requiresExecutionContext;
  }
  get window() {
    return this._enabledCheckbox.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._enabledCheckbox.resizeToWidth(width);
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
