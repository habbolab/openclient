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
  setupPreset(e, t, r, a, s, referenceOnTargetSupported = false, d = -1, variableFilter = null) {
    d |= 0;
    referenceOnTargetSupported = !!referenceOnTargetSupported;
    this._claimedSourceId = e | 0;
    this._referenceOnTargetSupported = referenceOnTargetSupported;
    this._r3423639e7008b1 = t == null ? [] : t.concat();
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._min = a | 0;
    this._max = s | 0;
    this._variableFilter = variableFilter;
    this._input = this._presetManager.createValueOrVariableInput(this.onVariableIconClicked, d === 0 ? -1 : d);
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
    if (d < 0) {
      this.initializeSection(r, this._input);
    }
  }
  get window() {
    return this._section == null ? this._input.window : super.window;
  }
  resizeToWidth(e) {
    if (this._section == null) {
      this._input.resizeToWidth(e | 0);
    } else {
      super.resizeToWidth(e | 0);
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
    t,
    r,
    a,
    s,
    o = ValueOrVariableSection.NO_PRIMARY_TARGET,
    referenceOnTargetSelected = false,
  ) {
    r |= 0;
    a |= 0;
    s |= 0;
    o |= 0;
    referenceOnTargetSelected = !!referenceOnTargetSelected;
    this._applyingState = true;
    try {
      this._variableTarget = r | 0;
      this._independentTarget = r | 0;
      this._primaryTarget = o | 0;
      this._referenceOnTargetSelected = referenceOnTargetSelected;
      this._referenceVariableOnTarget = false;
      this._option =
        a === ValueOrVariableSection.OPTION_VARIABLE
          ? ValueOrVariableSection.OPTION_VARIABLE
          : ValueOrVariableSection.OPTION_LITERAL;
      this._literalValue = s | 0;
      this._valid = true;
      this._ambiguous = false;
      this.reinitializeTargetOptions(r);
      this._popup.init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, t, r);
      this._selectedVariable = this._popup.selected;
      this._valid =
        this._option === ValueOrVariableSection.OPTION_LITERAL ||
        (this._selectedVariable != null && this.variableSelectionFilter(this._selectedVariable));
      this._input.setTextSilently(
        this._option === ValueOrVariableSection.OPTION_VARIABLE
          ? (this._selectedVariable?.variableName ?? "")
          : String(s | 0),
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
  set text(e) {
    this._input.text = e;
  }
  get variableOnlyOrEmpty() {
    return this._variableOnlyOrEmpty;
  }
  set variableOnlyOrEmpty(e) {
    this._variableOnlyOrEmpty = !!e;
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
  attachInputSourceControl(e, inputSourceControlPreset) {
    this._popup.attachInputSource(e, inputSourceControlPreset);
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
    let e = this.window;
    for (; e != null;) {
      if (!e.visible || !e.isEnabled()) return false;
      if (e === e.desktop) return true;
      e = e.parent;
    }
    return false;
  }
  get validationError() {
    return this.validationActive ? this.currentValidationError : null;
  }
  hideDetachedWindows() {
    this._popup.hide();
  }
  set sourceType(e) {
    if (!this._applyingState) {
      this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, e | 0);
    }
  }
  onVariableIconClicked = __name(() => {
    this._popup.toggle();
  }, "onVariableIconClicked");
  onInputTextChanged = __name((e) => {
    if (this._applyingState) return;
    let t = ValueOrVariableSection;
    this._ambiguous = false;
    if (t.isNumericText(e)) {
      this._option = t.OPTION_LITERAL;
      let r = t.parseNumericText(e);
      this._valid =
        !Number.isNaN(r) &&
        r === Math.floor(r) &&
        r >= -2147483648 &&
        r <= 2147483647 &&
        r >= this._min &&
        r <= this._max;
      if (this._valid) {
        this._literalValue = r | 0;
      }
    } else if (e === "-" || e === "+") {
      this._option = t.OPTION_LITERAL;
      this._valid = false;
    } else {
      this._option = t.OPTION_VARIABLE;
      this.updateReferenceVariableOnTargetState();
      let r = this.variablesNamed(e);
      this._ambiguous = r.length > 1;
      this._valid = r.length === 1;
      if (this._valid) {
        this._selectedVariable = r[0];
        this._popup.selectSilently(this._selectedVariable);
      } else {
        if (this._variableOnlyOrEmpty && e.length === 0) {
          this._selectedVariable = null;
          this._popup.selectSilently(null);
        }
      }
      this._input.setTextSilently(e);
    }
    if (this._option === t.OPTION_LITERAL) {
      this.updateReferenceVariableOnTargetState();
    }
    this.updateTargetIndicator();
    this.updateInvalidState();
    this.refreshClaimedSourceVisibility();
  }, "onInputTextChanged");
  onPopupVariableChanged = __name((selectedVariable, t) => {
    if (!this._applyingState) {
      this._selectedVariable = selectedVariable;
      if (t) {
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
  updateReferenceVariableOnTargetState(e = true) {
    if (!this._referenceOnTargetSupported) return;
    let referenceVariableOnTarget = this._referenceVariableOnTarget;
    let variableTarget = this._variableTarget;
    let a = this.isPrimaryTargetEligible && this._variableTarget === this._primaryTarget;
    let s = this._option === ValueOrVariableSection.OPTION_VARIABLE && this._referenceOnTargetSelected && a;
    if (s) {
      if (!referenceVariableOnTarget) {
        this._independentTarget = this._variableTarget;
      }
      this.applyVariableTarget(this._primaryTarget, true);
    } else {
      if (referenceVariableOnTarget) {
        this.applyVariableTarget(this._independentTarget, true);
      }
    }
    this._referenceVariableOnTarget = s;
    this._popup.updateReferenceVariableOnTargetState(this._referenceOnTargetSelected, a, s);
    if (
      e &&
      !this._applyingState &&
      (referenceVariableOnTarget !== s || (s && variableTarget !== this._variableTarget))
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
  applyVariableTarget(variableTarget, t) {
    return this._variableTarget === variableTarget
      ? (this._popup.syncTarget(variableTarget), false)
      : ((this._variableTarget = variableTarget),
        t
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
    let t = ValueOrVariableSection;
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._legacyTarget = t.NO_LEGACY_TARGET;
    if (this._independentTarget !== t.NO_PRIMARY_TARGET && !this._rc33f587ba8d9ef.includes(this._independentTarget)) {
      this._rc33f587ba8d9ef.push(this._independentTarget);
      this._legacyTarget = this._independentTarget;
    }
    if (!this._rc33f587ba8d9ef.includes(legacyTarget)) {
      this._rc33f587ba8d9ef.push(legacyTarget);
      if (this._legacyTarget === t.NO_LEGACY_TARGET) {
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
  reinitTargets(e) {
    this._r3423639e7008b1 = e.slice();
    this._rc33f587ba8d9ef = e.slice();
    this._legacyTarget = ValueOrVariableSection.NO_LEGACY_TARGET;
    let t = e.includes(this._variableTarget) ? this._variableTarget : e[0];
    this._popup.reinitTargets(e, t);
    this.target = t;
  }
  get currentValidationError() {
    let e =
      this._valid &&
      (this._option !== ValueOrVariableSection.OPTION_VARIABLE ||
        (this._selectedVariable != null && this.variableSelectionFilter(this._selectedVariable)));
    return this._variableOnlyOrEmpty
      ? this.isEmpty || (e && this._option === ValueOrVariableSection.OPTION_VARIABLE)
        ? null
        : this.localizations.getLocalization(
            "wiredfurni.params.variables.reference_value.variable_or_empty",
            "Select an available variable or leave this field empty.",
          )
      : e
        ? null
        : this.localizations.getLocalization(
            this._ambiguous
              ? "wiredfurni.params.variables.reference_value.ambiguous"
              : "wiredfurni.params.variables.reference_value.invalid",
            this._ambiguous ? "More than one variable has this name." : "Enter a valid whole number or variable name.",
          );
  }
  variablesNamed(e) {
    let t = e.toLowerCase();
    return this._popup.eligibleVariables.filter((r) => r.variableName.toLowerCase() === t);
  }
  static isNumericText(e) {
    return this.DECIMAL_PATTERN.test(e) || this.HEX_PATTERN.test(e) || this.BINARY_PATTERN.test(e);
  }
  static parseNumericText(e) {
    return this.HEX_PATTERN.test(e)
      ? parseInt(e.substring(2), 16)
      : this.BINARY_PATTERN.test(e)
        ? parseInt(e.substring(2), 2)
        : Number(e);
  }
  variableSelectionFilter = __name(
    (e) => e.hasValue && (this._variableFilter == null || this._variableFilter(e)),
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
