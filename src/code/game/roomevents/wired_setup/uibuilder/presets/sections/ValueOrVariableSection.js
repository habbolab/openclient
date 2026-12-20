var ValueOrVariableSection = class ValueOrVariableSection extends AbstractSectionPreset {
  static {
    __name(this, "ValueOrVariableSection");
  }
  static OPTION_LITERAL = 0;
  static OPTION_VARIABLE = 1;
  static NO_LEGACY_TARGET = -2147483648;
  static NO_PRIMARY_TARGET = -2147483648;
  static DECIMAL_PATTERN = /^-?\d+$/;
  static HEX_PATTERN = /^0x[0-9a-fA-F]+$/;
  static BINARY_PATTERN = /^0b[01]+$/;
  _input;
  _popup;
  _claimedSourceId = 0;
  _option = ValueOrVariableSection.OPTION_LITERAL;
  _literalValue = 0;
  _selectedVariable = null;
  _variableTarget = 0;
  _r3423639e7008b1 = [];
  _rc33f587ba8d9ef = [];
  _legacyTarget = ValueOrVariableSection.NO_LEGACY_TARGET;
  _referenceOnTargetSupported = false;
  _referenceOnTargetSelected = false;
  _referenceVariableOnTarget = false;
  _primaryTarget = ValueOrVariableSection.NO_PRIMARY_TARGET;
  _independentTarget = ValueOrVariableSection.NO_PRIMARY_TARGET;
  _min = 0;
  _max = 0;
  _valid = true;
  _ambiguous = false;
  _applyingState = false;
  _variableOnlyOrEmpty = false;
  _variableFilter = null;
  setupPreset(
    claimedSourceId,
    targets,
    title,
    minValue,
    maxValue,
    referenceOnTargetSupported = false,
    inputWidth = -1,
    variableFilter = null,
  ) {
    inputWidth |= 0;
    referenceOnTargetSupported = !!referenceOnTargetSupported;
    this._claimedSourceId = claimedSourceId | 0;
    this._referenceOnTargetSupported = referenceOnTargetSupported;
    this._r3423639e7008b1 = targets == null ? [] : targets.concat();
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._min = minValue | 0;
    this._max = maxValue | 0;
    this._variableFilter = variableFilter;
    this._input = this._presetManager.createValueOrVariableInput(
      this.onVariableIconClicked,
      inputWidth === 0 ? -1 : inputWidth,
    );
    this._popup = this._presetManager.createValueOrVariablePopup(
      this._input.anchorWindow,
      this.variableSelectionFilter,
      this.onPopupVariableChanged,
      this.onPopupSourceTypeChanged,
      this.l("variables.reference_value.target"),
      referenceOnTargetSupported,
      this.onReferenceVariableOnTargetChanged,
    );
    this._input.addTextChangeListener(this.onInputTextChanged);
    if (inputWidth < 0) {
      this.initializeSection(title, this._input);
    }
  }
  get window() {
    return this._section == null ? this._input.window : super.window;
  }
  resizeToWidth(width) {
    if (this._section == null) {
      this._input.resizeToWidth(width | 0);
    } else {
      super.resizeToWidth(width | 0);
    }
  }
  hasStaticWidth() {
    return this._section == null && this._input.hasStaticWidth();
  }
  get staticWidth() {
    return this._section == null ? this._input.staticWidth : super.staticWidth;
  }
  init(
    unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
    initialVariableId,
    variableTarget,
    option,
    literalValue,
    primaryTarget = ValueOrVariableSection.NO_PRIMARY_TARGET,
    referenceOnTargetSelected = false,
  ) {
    variableTarget |= 0;
    option |= 0;
    literalValue |= 0;
    primaryTarget |= 0;
    referenceOnTargetSelected = !!referenceOnTargetSelected;
    this._applyingState = true;
    try {
      this._variableTarget = variableTarget | 0;
      this._independentTarget = variableTarget | 0;
      this._primaryTarget = primaryTarget | 0;
      this._referenceOnTargetSelected = referenceOnTargetSelected;
      this._referenceVariableOnTarget = false;
      this._option =
        option === ValueOrVariableSection.OPTION_VARIABLE
          ? ValueOrVariableSection.OPTION_VARIABLE
          : ValueOrVariableSection.OPTION_LITERAL;
      this._literalValue = literalValue | 0;
      this._valid = true;
      this._ambiguous = false;
      this.reinitializeTargetOptions(variableTarget);
      this._popup.init(
        unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
        initialVariableId,
        variableTarget,
      );
      this._selectedVariable = this._popup.selected;
      this._valid =
        this._option === ValueOrVariableSection.OPTION_LITERAL ||
        (this._selectedVariable != null && this.variableSelectionFilter(this._selectedVariable));
      this._input.setTextSilently(
        this._option === ValueOrVariableSection.OPTION_VARIABLE
          ? (this._selectedVariable?.variableName ?? "")
          : String(literalValue | 0),
      );
      this._input.setInvalid(null);
      this.updateReferenceVariableOnTargetState(false);
      this.updateTargetIndicator();
    } finally {
      this._applyingState = false;
    }
    this.refreshClaimedSourceVisibility();
  }
  onEditInitialized() {
    this._applyingState = true;
    try {
      this.updateReferenceVariableOnTargetState(false);
      this._popup.syncTarget(this._variableTarget);
      this._selectedVariable = this._popup.selected;
      this.updateTargetIndicator();
    } finally {
      this._applyingState = false;
    }
    this.refreshClaimedSourceVisibility();
  }
  set target(independentTarget) {
    independentTarget |= 0;
    if (this._referenceVariableOnTarget) {
      this.applyVariableTarget(this._primaryTarget, true);
      this.refreshClaimedSourceVisibility();
      return;
    }
    if (this._variableTarget === independentTarget) {
      this._popup.syncTarget(independentTarget);
      this.refreshClaimedSourceVisibility();
      return;
    }
    this._applyingState = true;
    try {
      this._independentTarget = independentTarget;
      this.applyVariableTarget(independentTarget, false);
    } finally {
      this._applyingState = false;
    }
    this.updateReferenceVariableOnTargetState();
    this.refreshClaimedSourceVisibility();
  }
  get target() {
    return this._variableTarget;
  }
  set primaryTarget(primaryTarget) {
    primaryTarget |= 0;
    if (this._primaryTarget === primaryTarget) {
      this.updateReferenceVariableOnTargetState();
      return;
    }
    this._primaryTarget = primaryTarget;
    this.updateReferenceVariableOnTargetState();
  }
  get referenceVariableOnTarget() {
    return this._referenceVariableOnTarget;
  }
  get option() {
    return this._option;
  }
  get numberValue() {
    return this._literalValue;
  }
  get selected() {
    return this._selectedVariable;
  }
  get isEmpty() {
    return this._input.text.length === 0;
  }
  set text(text) {
    this._input.text = text;
  }
  get variableOnlyOrEmpty() {
    return this._variableOnlyOrEmpty;
  }
  set variableOnlyOrEmpty(variableOnlyOrEmpty) {
    this._variableOnlyOrEmpty = !!variableOnlyOrEmpty;
    this.updateInvalidState();
  }
  get finalizeSelection() {
    if (this._variableOnlyOrEmpty && this.isEmpty) {
      this._selectedVariable = null;
      this._popup.selectSilently(null);
    }
    return this._popup.finalizeSelection;
  }
  isSourcePickingDisabled() {
    return !this.validationActive;
  }
  get claimedBaseSourceType() {
    return WiredInputSourcePicker.MERGED_SOURCE;
  }
  get claimedSourceId() {
    return this._claimedSourceId;
  }
  attachInputSourceControl(title, inputSourceControlPreset) {
    this._popup.attachInputSource(title, inputSourceControlPreset);
    this.refreshClaimedSourceVisibility();
  }
  syncClaimedSourceType(target) {
    this.target = target;
  }
  refreshClaimedSourceVisibility() {
    this._popup.refreshSourceVisibility();
    this.updateInvalidState();
  }
  get validationActive() {
    if (this.disposed || this.window == null) return false;
    let current = this.window;
    for (; current != null;) {
      if (!current.visible || !current.isEnabled()) return false;
      if (current === current.desktop) return true;
      current = current.parent;
    }
    return false;
  }
  get validationError() {
    return this.validationActive ? this.currentValidationError : null;
  }
  hideDetachedWindows() {
    this._popup.hide();
  }
  set sourceType(sourceType) {
    if (!this._applyingState) {
      this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, sourceType | 0);
    }
  }
  onVariableIconClicked = __name(() => {
    this._popup.toggle();
  }, "onVariableIconClicked");
  onInputTextChanged = __name((text) => {
    if (this._applyingState) return;
    let sectionClass = ValueOrVariableSection;
    this._ambiguous = false;
    if (sectionClass.isNumericText(text)) {
      this._option = sectionClass.OPTION_LITERAL;
      let numericValue = sectionClass.parseNumericText(text);
      this._valid =
        !Number.isNaN(numericValue) &&
        numericValue === Math.floor(numericValue) &&
        numericValue >= -2147483648 &&
        numericValue <= 2147483647 &&
        numericValue >= this._min &&
        numericValue <= this._max;
      if (this._valid) {
        this._literalValue = numericValue | 0;
      }
    } else if (text === "-" || text === "+") {
      this._option = sectionClass.OPTION_LITERAL;
      this._valid = false;
    } else {
      this._option = sectionClass.OPTION_VARIABLE;
      this.updateReferenceVariableOnTargetState();
      let matchingVariables = this.variablesNamed(text);
      this._ambiguous = matchingVariables.length > 1;
      this._valid = matchingVariables.length === 1;
      if (this._valid) {
        this._selectedVariable = matchingVariables[0];
        this._popup.selectSilently(this._selectedVariable);
      } else {
        if (this._variableOnlyOrEmpty && text.length === 0) {
          this._selectedVariable = null;
          this._popup.selectSilently(null);
        }
      }
      this._input.setTextSilently(text);
    }
    if (this._option === sectionClass.OPTION_LITERAL) {
      this.updateReferenceVariableOnTargetState();
    }
    this.updateTargetIndicator();
    this.updateInvalidState();
    this.refreshClaimedSourceVisibility();
  }, "onInputTextChanged");
  onPopupVariableChanged = __name((selectedVariable, referenceOnTargetSelected) => {
    if (!this._applyingState) {
      this._selectedVariable = selectedVariable;
      if (referenceOnTargetSelected) {
        this._option = ValueOrVariableSection.OPTION_VARIABLE;
      }
      this.updateReferenceVariableOnTargetState();
      if (this._option === ValueOrVariableSection.OPTION_VARIABLE) {
        this._selectedVariable = this._popup.selected;
        this._input.setTextSilently(this._selectedVariable?.variableName ?? "");
        this._valid = this._selectedVariable != null && this.variableSelectionFilter(this._selectedVariable);
        this._ambiguous = false;
      }
      this.updateTargetIndicator();
      this.updateInvalidState();
      this.refreshClaimedSourceVisibility();
    }
  }, "onPopupVariableChanged");
  onPopupSourceTypeChanged = __name((sourceType) => {
    this.sourceType = sourceType;
  }, "onPopupSourceTypeChanged");
  onReferenceVariableOnTargetChanged = __name((referenceOnTargetSelected) => {
    if (!this._applyingState) {
      this._referenceOnTargetSelected = referenceOnTargetSelected;
      this.onPopupVariableChanged(this._popup.selected, referenceOnTargetSelected);
    }
  }, "onReferenceVariableOnTargetChanged");
  updateReferenceVariableOnTargetState(notify = true) {
    if (!this._referenceOnTargetSupported) return;
    let referenceVariableOnTarget = this._referenceVariableOnTarget;
    let variableTarget = this._variableTarget;
    let targetIsPrimary = this.isPrimaryTargetEligible && this._variableTarget === this._primaryTarget;
    let referencesTarget =
      this._option === ValueOrVariableSection.OPTION_VARIABLE && this._referenceOnTargetSelected && targetIsPrimary;
    if (referencesTarget) {
      if (!referenceVariableOnTarget) {
        this._independentTarget = this._variableTarget;
      }
      this.applyVariableTarget(this._primaryTarget, true);
    } else {
      if (referenceVariableOnTarget) {
        this.applyVariableTarget(this._independentTarget, true);
      }
    }
    this._referenceVariableOnTarget = referencesTarget;
    this._popup.updateReferenceVariableOnTargetState(
      this._referenceOnTargetSelected,
      targetIsPrimary,
      referencesTarget,
    );
    if (
      notify &&
      !this._applyingState &&
      (referenceVariableOnTarget !== referencesTarget || (referencesTarget && variableTarget !== this._variableTarget))
    ) {
      this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, this._claimedSourceId);
    }
  }
  get isPrimaryTargetEligible() {
    return (
      this._primaryTarget === WiredInputSourcePicker.FURNI_SOURCE ||
      this._primaryTarget === WiredInputSourcePicker.USER_SOURCE
    );
  }
  applyVariableTarget(variableTarget, referenceOnTarget) {
    return this._variableTarget === variableTarget
      ? (this._popup.syncTarget(variableTarget), false)
      : ((this._variableTarget = variableTarget),
        referenceOnTarget
          ? this._rc33f587ba8d9ef.includes(variableTarget)
            ? this._popup.syncTarget(variableTarget)
            : this.reinitializeTargetsPreservingIndependentTarget(variableTarget)
          : this._legacyTarget !== ValueOrVariableSection.NO_LEGACY_TARGET && variableTarget !== this._legacyTarget
            ? ((this._legacyTarget = ValueOrVariableSection.NO_LEGACY_TARGET),
              (this._rc33f587ba8d9ef = this._r3423639e7008b1.concat()),
              this._popup.reinitTargets(this._rc33f587ba8d9ef, variableTarget))
            : this._popup.syncTarget(variableTarget),
        (this._selectedVariable = this._popup.selected),
        this._option === ValueOrVariableSection.OPTION_VARIABLE &&
          (this._input.setTextSilently(this._selectedVariable?.variableName ?? ""),
          (this._valid = this._selectedVariable != null && this.variableSelectionFilter(this._selectedVariable)),
          (this._ambiguous = false)),
        this.updateTargetIndicator(),
        this.updateInvalidState(),
        true);
  }
  reinitializeTargetsPreservingIndependentTarget(legacyTarget) {
    let sectionClass = ValueOrVariableSection;
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._legacyTarget = sectionClass.NO_LEGACY_TARGET;
    if (
      this._independentTarget !== sectionClass.NO_PRIMARY_TARGET &&
      !this._rc33f587ba8d9ef.includes(this._independentTarget)
    ) {
      this._rc33f587ba8d9ef.push(this._independentTarget);
      this._legacyTarget = this._independentTarget;
    }
    if (!this._rc33f587ba8d9ef.includes(legacyTarget)) {
      this._rc33f587ba8d9ef.push(legacyTarget);
      if (this._legacyTarget === sectionClass.NO_LEGACY_TARGET) {
        this._legacyTarget = legacyTarget;
      }
    }
    this._popup.reinitTargets(this._rc33f587ba8d9ef, legacyTarget);
  }
  reinitializeTargetOptions(legacyTarget) {
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._legacyTarget = ValueOrVariableSection.NO_LEGACY_TARGET;
    if (!this._rc33f587ba8d9ef.includes(legacyTarget)) {
      this._rc33f587ba8d9ef.push(legacyTarget);
      this._legacyTarget = legacyTarget;
    }
    this._popup.reinitTargets(this._rc33f587ba8d9ef, legacyTarget);
  }
  updateTargetIndicator() {
    this._input.setTargetIndicator(
      this._variableTarget,
      this._option === ValueOrVariableSection.OPTION_VARIABLE && this._rc33f587ba8d9ef.length > 1,
    );
  }
  updateInvalidState() {
    this._input.setInvalid(this.validationError);
  }
  reinitTargets(targets) {
    this._r3423639e7008b1 = targets.slice();
    this._rc33f587ba8d9ef = targets.slice();
    this._legacyTarget = ValueOrVariableSection.NO_LEGACY_TARGET;
    let selectedTarget = targets.includes(this._variableTarget) ? this._variableTarget : targets[0];
    this._popup.reinitTargets(targets, selectedTarget);
    this.target = selectedTarget;
  }
  get currentValidationError() {
    let isValid =
      this._valid &&
      (this._option !== ValueOrVariableSection.OPTION_VARIABLE ||
        (this._selectedVariable != null && this.variableSelectionFilter(this._selectedVariable)));
    return this._variableOnlyOrEmpty
      ? this.isEmpty || (isValid && this._option === ValueOrVariableSection.OPTION_VARIABLE)
        ? null
        : this.localizations.getLocalization(
            "wiredfurni.params.variables.reference_value.variable_or_empty",
            "Select an available variable or leave this field empty.",
          )
      : isValid
        ? null
        : this.localizations.getLocalization(
            this._ambiguous
              ? "wiredfurni.params.variables.reference_value.ambiguous"
              : "wiredfurni.params.variables.reference_value.invalid",
            this._ambiguous ? "More than one variable has this name." : "Enter a valid whole number or variable name.",
          );
  }
  variablesNamed(name) {
    let lowerName = name.toLowerCase();
    return this._popup.eligibleVariables.filter((variable) => variable.variableName.toLowerCase() === lowerName);
  }
  static isNumericText(text) {
    return this.DECIMAL_PATTERN.test(text) || this.HEX_PATTERN.test(text) || this.BINARY_PATTERN.test(text);
  }
  static parseNumericText(text) {
    return this.HEX_PATTERN.test(text)
      ? parseInt(text.substring(2), 16)
      : this.BINARY_PATTERN.test(text)
        ? parseInt(text.substring(2), 2)
        : Number(text);
  }
  variableSelectionFilter = __name(
    (variable) => variable.hasValue && (this._variableFilter == null || this._variableFilter(variable)),
    "variableSelectionFilter",
  );
  get childPresets() {
    return this._section == null ? [this._input, this._popup] : super.childPresets.concat([this._popup]);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._input = null;
      this._popup = null;
      this._selectedVariable = null;
      this._variableFilter = null;
      this._r3423639e7008b1 = null;
      this._rc33f587ba8d9ef = null;
      this._referenceOnTargetSelected = false;
      this._referenceVariableOnTarget = false;
    }
  }
};
