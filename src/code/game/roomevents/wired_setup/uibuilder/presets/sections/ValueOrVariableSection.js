var ValueOrVariableSection = class ValueOrVariableSection extends HabbiconState {
  static {
    __name(this, "ValueOrVariableSection");
  }
  static OPTION_LITERAL = 0;
  static OPTION_VARIABLE = 1;
  static _ra91272df949ed0 = -2147483648;
  static _r3f24653e7d8cec = -2147483648;
  static _rd7a4abee89deb0 = /^-?\d+$/;
  static HEX_PATTERN = /^0x[0-9a-fA-F]+$/;
  static _rbad358937aa737 = /^0b[01]+$/;
  _input;
  _popup;
  _claimedSourceId = 0;
  _option = ValueOrVariableSection.OPTION_LITERAL;
  _r8636dbea6c1ea9 = 0;
  _r527ea96a904fdf = null;
  _variableTarget = 0;
  _r3423639e7008b1 = [];
  _rc33f587ba8d9ef = [];
  _r00265c74ff72a3 = ValueOrVariableSection._ra91272df949ed0;
  _referenceOnTargetSupported = false;
  _referenceOnTargetSelected = false;
  _r4c2d0b092a6956 = false;
  _r623810823a7b26 = ValueOrVariableSection._r3f24653e7d8cec;
  _rc898e152f157a6 = ValueOrVariableSection._r3f24653e7d8cec;
  _min = 0;
  _max = 0;
  _valid = true;
  _r7531972ea49736 = false;
  _r3bf695f6efd340 = false;
  _ra80444cfbd2c6a = false;
  _variableFilter = null;
  setupPreset(e, t, r, a, s, o = false, d = -1, c = null) {
    d |= 0;
    o = !!o;
    this._claimedSourceId = e | 0;
    this._referenceOnTargetSupported = o;
    this._r3423639e7008b1 = t == null ? [] : t.concat();
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._min = a | 0;
    this._max = s | 0;
    this._variableFilter = c;
    this._input = this._presetManager.createValueOrVariableInput(this._r4d3385c26d5073, d === 0 ? -1 : d);
    this._popup = this._presetManager.createValueOrVariablePopup(
      this._input.anchorWindow,
      this.variableSelectionFilter,
      this._rc358796333b95a,
      this._rbfb8cf3a8e0dd9,
      this.l("variables.reference_value.target"),
      o,
      this.onReferenceVariableOnTargetChanged,
    );
    this._input.addTextChangeListener(this._r540dadaae97095);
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
  init(e, t, r, a, s, o = ValueOrVariableSection._r3f24653e7d8cec, d = false) {
    r |= 0;
    a |= 0;
    s |= 0;
    o |= 0;
    d = !!d;
    this._r3bf695f6efd340 = true;
    try {
      this._variableTarget = r | 0;
      this._rc898e152f157a6 = r | 0;
      this._r623810823a7b26 = o | 0;
      this._referenceOnTargetSelected = d;
      this._r4c2d0b092a6956 = false;
      this._option =
        a === ValueOrVariableSection.OPTION_VARIABLE
          ? ValueOrVariableSection.OPTION_VARIABLE
          : ValueOrVariableSection.OPTION_LITERAL;
      this._r8636dbea6c1ea9 = s | 0;
      this._valid = true;
      this._r7531972ea49736 = false;
      this._re1dad11388a887(r);
      this._popup.init(e, t, r);
      this._r527ea96a904fdf = this._popup.selected;
      this._valid =
        this._option === ValueOrVariableSection.OPTION_LITERAL ||
        (this._r527ea96a904fdf != null && this.variableSelectionFilter(this._r527ea96a904fdf));
      this._input.setTextSilently(
        this._option === ValueOrVariableSection.OPTION_VARIABLE
          ? (this._r527ea96a904fdf?.variableName ?? "")
          : String(s | 0),
      );
      this._input.setInvalid(null);
      this.updateReferenceVariableOnTargetState(false);
      this._rc9bd5c46c36d60();
    } finally {
      this._r3bf695f6efd340 = false;
    }
    this.refreshClaimedSourceVisibility();
  }
  onEditInitialized() {
    this._r3bf695f6efd340 = true;
    try {
      this.updateReferenceVariableOnTargetState(false);
      this._popup.syncTarget(this._variableTarget);
      this._r527ea96a904fdf = this._popup.selected;
      this._rc9bd5c46c36d60();
    } finally {
      this._r3bf695f6efd340 = false;
    }
    this.refreshClaimedSourceVisibility();
  }
  set target(e) {
    e |= 0;
    if (this._r4c2d0b092a6956) {
      this._r4769587eea4647(this._r623810823a7b26, true);
      this.refreshClaimedSourceVisibility();
      return;
    }
    if (this._variableTarget === e) {
      this._popup.syncTarget(e);
      this.refreshClaimedSourceVisibility();
      return;
    }
    this._r3bf695f6efd340 = true;
    try {
      this._rc898e152f157a6 = e;
      this._r4769587eea4647(e, false);
    } finally {
      this._r3bf695f6efd340 = false;
    }
    this.updateReferenceVariableOnTargetState();
    this.refreshClaimedSourceVisibility();
  }
  get target() {
    return this._variableTarget;
  }
  set primaryTarget(e) {
    e |= 0;
    if (this._r623810823a7b26 === e) {
      this.updateReferenceVariableOnTargetState();
      return;
    }
    this._r623810823a7b26 = e;
    this.updateReferenceVariableOnTargetState();
  }
  get referenceVariableOnTarget() {
    return this._r4c2d0b092a6956;
  }
  get option() {
    return this._option;
  }
  get numberValue() {
    return this._r8636dbea6c1ea9;
  }
  get selected() {
    return this._r527ea96a904fdf;
  }
  get isEmpty() {
    return this._input.text.length === 0;
  }
  set text(e) {
    this._input.text = e;
  }
  get variableOnlyOrEmpty() {
    return this._ra80444cfbd2c6a;
  }
  set variableOnlyOrEmpty(e) {
    this._ra80444cfbd2c6a = !!e;
    this.updateInvalidState();
  }
  get finalizeSelection() {
    if (this._ra80444cfbd2c6a && this.isEmpty) {
      this._r527ea96a904fdf = null;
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
  attachInputSourceControl(e, t) {
    this._popup.attachInputSource(e, t);
    this.refreshClaimedSourceVisibility();
  }
  syncClaimedSourceType(e) {
    this.target = e;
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
    return this.validationActive ? this._r5b3688f434eaef : null;
  }
  hideDetachedWindows() {
    this._popup.hide();
  }
  set sourceType(e) {
    if (!this._r3bf695f6efd340) {
      this._roomEvents.wiredCtrl.setMergedSourceType(this._claimedSourceId, e | 0);
    }
  }
  _r4d3385c26d5073 = __name(() => {
    this._popup.toggle();
  }, "_r4d3385c26d5073");
  _r540dadaae97095 = __name((e) => {
    if (this._r3bf695f6efd340) return;
    let t = ValueOrVariableSection;
    this._r7531972ea49736 = false;
    if (t._r9e54c6c7f210c7(e)) {
      this._option = t.OPTION_LITERAL;
      let r = t._r6d671cd9c1dc3a(e);
      this._valid =
        !Number.isNaN(r) &&
        r === Math.floor(r) &&
        r >= -2147483648 &&
        r <= 2147483647 &&
        r >= this._min &&
        r <= this._max;
      if (this._valid) {
        this._r8636dbea6c1ea9 = r | 0;
      }
    } else if (e === "-" || e === "+") {
      this._option = t.OPTION_LITERAL;
      this._valid = false;
    } else {
      this._option = t.OPTION_VARIABLE;
      this.updateReferenceVariableOnTargetState();
      let r = this._r6758bcdc9b3526(e);
      this._r7531972ea49736 = r.length > 1;
      this._valid = r.length === 1;
      if (this._valid) {
        this._r527ea96a904fdf = r[0];
        this._popup.selectSilently(this._r527ea96a904fdf);
      } else {
        if (this._ra80444cfbd2c6a && e.length === 0) {
          this._r527ea96a904fdf = null;
          this._popup.selectSilently(null);
        }
      }
      this._input.setTextSilently(e);
    }
    if (this._option === t.OPTION_LITERAL) {
      this.updateReferenceVariableOnTargetState();
    }
    this._rc9bd5c46c36d60();
    this.updateInvalidState();
    this.refreshClaimedSourceVisibility();
  }, "_r540dadaae97095");
  _rc358796333b95a = __name((e, t) => {
    if (!this._r3bf695f6efd340) {
      this._r527ea96a904fdf = e;
      if (t) {
        this._option = ValueOrVariableSection.OPTION_VARIABLE;
      }
      this.updateReferenceVariableOnTargetState();
      if (this._option === ValueOrVariableSection.OPTION_VARIABLE) {
        this._r527ea96a904fdf = this._popup.selected;
        this._input.setTextSilently(this._r527ea96a904fdf?.variableName ?? "");
        this._valid = this._r527ea96a904fdf != null && this.variableSelectionFilter(this._r527ea96a904fdf);
        this._r7531972ea49736 = false;
      }
      this._rc9bd5c46c36d60();
      this.updateInvalidState();
      this.refreshClaimedSourceVisibility();
    }
  }, "_rc358796333b95a");
  _rbfb8cf3a8e0dd9 = __name((e) => {
    this.sourceType = e;
  }, "_rbfb8cf3a8e0dd9");
  onReferenceVariableOnTargetChanged = __name((e) => {
    if (!this._r3bf695f6efd340) {
      this._referenceOnTargetSelected = e;
      this._rc358796333b95a(this._popup.selected, e);
    }
  }, "onReferenceVariableOnTargetChanged");
  updateReferenceVariableOnTargetState(e = true) {
    if (!this._referenceOnTargetSupported) return;
    let t = this._r4c2d0b092a6956;
    let r = this._variableTarget;
    let a = this._r02e384e8847146 && this._variableTarget === this._r623810823a7b26;
    let s = this._option === ValueOrVariableSection.OPTION_VARIABLE && this._referenceOnTargetSelected && a;
    if (s) {
      if (!t) {
        this._rc898e152f157a6 = this._variableTarget;
      }
      this._r4769587eea4647(this._r623810823a7b26, true);
    } else {
      if (t) {
        this._r4769587eea4647(this._rc898e152f157a6, true);
      }
    }
    this._r4c2d0b092a6956 = s;
    this._popup.updateReferenceVariableOnTargetState(this._referenceOnTargetSelected, a, s);
    if (e && !this._r3bf695f6efd340 && (t !== s || (s && r !== this._variableTarget))) {
      this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, this._claimedSourceId);
    }
  }
  get _r02e384e8847146() {
    return (
      this._r623810823a7b26 === WiredInputSourcePicker.FURNI_SOURCE ||
      this._r623810823a7b26 === WiredInputSourcePicker.USER_SOURCE
    );
  }
  _r4769587eea4647(e, t) {
    return this._variableTarget === e
      ? (this._popup.syncTarget(e), false)
      : ((this._variableTarget = e),
        t
          ? this._rc33f587ba8d9ef.includes(e)
            ? this._popup.syncTarget(e)
            : this._rb32355a0fb1d9d(e)
          : this._r00265c74ff72a3 !== ValueOrVariableSection._ra91272df949ed0 && e !== this._r00265c74ff72a3
            ? ((this._r00265c74ff72a3 = ValueOrVariableSection._ra91272df949ed0),
              (this._rc33f587ba8d9ef = this._r3423639e7008b1.concat()),
              this._popup.reinitTargets(this._rc33f587ba8d9ef, e))
            : this._popup.syncTarget(e),
        (this._r527ea96a904fdf = this._popup.selected),
        this._option === ValueOrVariableSection.OPTION_VARIABLE &&
          (this._input.setTextSilently(this._r527ea96a904fdf?.variableName ?? ""),
          (this._valid = this._r527ea96a904fdf != null && this.variableSelectionFilter(this._r527ea96a904fdf)),
          (this._r7531972ea49736 = false)),
        this._rc9bd5c46c36d60(),
        this.updateInvalidState(),
        true);
  }
  _rb32355a0fb1d9d(e) {
    let t = ValueOrVariableSection;
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._r00265c74ff72a3 = t._ra91272df949ed0;
    if (this._rc898e152f157a6 !== t._r3f24653e7d8cec && !this._rc33f587ba8d9ef.includes(this._rc898e152f157a6)) {
      this._rc33f587ba8d9ef.push(this._rc898e152f157a6);
      this._r00265c74ff72a3 = this._rc898e152f157a6;
    }
    if (!this._rc33f587ba8d9ef.includes(e)) {
      this._rc33f587ba8d9ef.push(e);
      if (this._r00265c74ff72a3 === t._ra91272df949ed0) {
        this._r00265c74ff72a3 = e;
      }
    }
    this._popup.reinitTargets(this._rc33f587ba8d9ef, e);
  }
  _re1dad11388a887(e) {
    this._rc33f587ba8d9ef = this._r3423639e7008b1.concat();
    this._r00265c74ff72a3 = ValueOrVariableSection._ra91272df949ed0;
    if (!this._rc33f587ba8d9ef.includes(e)) {
      this._rc33f587ba8d9ef.push(e);
      this._r00265c74ff72a3 = e;
    }
    this._popup.reinitTargets(this._rc33f587ba8d9ef, e);
  }
  _rc9bd5c46c36d60() {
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
    this._r00265c74ff72a3 = ValueOrVariableSection._ra91272df949ed0;
    let t = e.includes(this._variableTarget) ? this._variableTarget : e[0];
    this._popup.reinitTargets(e, t);
    this.target = t;
  }
  get _r5b3688f434eaef() {
    let e =
      this._valid &&
      (this._option !== ValueOrVariableSection.OPTION_VARIABLE ||
        (this._r527ea96a904fdf != null && this.variableSelectionFilter(this._r527ea96a904fdf)));
    return this._ra80444cfbd2c6a
      ? this.isEmpty || (e && this._option === ValueOrVariableSection.OPTION_VARIABLE)
        ? null
        : this.localizations.getLocalization(
            "wiredfurni.params.variables.reference_value.variable_or_empty",
            "Select an available variable or leave this field empty.",
          )
      : e
        ? null
        : this.localizations.getLocalization(
            this._r7531972ea49736
              ? "wiredfurni.params.variables.reference_value.ambiguous"
              : "wiredfurni.params.variables.reference_value.invalid",
            this._r7531972ea49736
              ? "More than one variable has this name."
              : "Enter a valid whole number or variable name.",
          );
  }
  _r6758bcdc9b3526(e) {
    let t = e.toLowerCase();
    return this._popup.eligibleVariables.filter((r) => r.variableName.toLowerCase() === t);
  }
  static _r9e54c6c7f210c7(e) {
    return this._rd7a4abee89deb0.test(e) || this.HEX_PATTERN.test(e) || this._rbad358937aa737.test(e);
  }
  static _r6d671cd9c1dc3a(e) {
    return this.HEX_PATTERN.test(e)
      ? parseInt(e.substring(2), 16)
      : this._rbad358937aa737.test(e)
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
      this._r527ea96a904fdf = null;
      this._variableFilter = null;
      this._r3423639e7008b1 = null;
      this._rc33f587ba8d9ef = null;
      this._referenceOnTargetSelected = false;
      this._r4c2d0b092a6956 = false;
    }
  }
};
