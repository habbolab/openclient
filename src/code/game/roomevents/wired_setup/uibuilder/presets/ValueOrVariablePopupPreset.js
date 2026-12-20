var ValueOrVariablePopupPreset = class ValueOrVariablePopupPreset extends WiredUIPreset {
  static {
    __name(this, "ValueOrVariablePopupPreset");
  }
  static POPUP_BACKGROUND_COLOR = 16382457;
  static VARIABLE_SOURCE_TITLE = "${wiredfurni.params.sources.merged.title.variables}";
  _anchor;
  _variableFilter = null;
  _onChangeVariable = null;
  _onChangeSourceType = null;
  _targetTitle = null;
  _referenceOnTargetSupported = false;
  _onReferenceOnTargetChange = null;
  _targetOptions = null;
  _suppressCallbacks = false;
  _selectedSourceType = 0;
  _referenceOnTargetSelected = false;
  _referenceOnTargetAvailable = false;
  _referenceSourceLocked = false;
  _picker;
  _externalPopupContent;
  _targetSelector = null;
  _targetSection = null;
  _inputSourceControl = null;
  _variableSourceSection = null;
  _variableSourceContainer = null;
  _variableSourceSplitter = null;
  _referenceVariableOnTargetGroup = null;
  _referenceOnTargetOption = null;
  _referenceOnTargetContainer = null;
  _referenceOnTargetSplitter = null;
  setupPreset(
    anchor,
    variableFilter,
    onChangeVariable,
    onChangeSourceType,
    targetTitle = null,
    referenceOnTargetSupported = false,
    onReferenceOnTargetChange = null,
  ) {
    referenceOnTargetSupported = !!referenceOnTargetSupported;
    this._anchor = anchor;
    this._variableFilter = variableFilter;
    this._onChangeVariable = onChangeVariable;
    this._onChangeSourceType = onChangeSourceType;
    this._targetTitle = targetTitle;
    this._referenceOnTargetSupported = referenceOnTargetSupported;
    this._onReferenceOnTargetChange = onReferenceOnTargetChange;
    let presetManager = this._presetManager;
    let presetWiredStyle = this._presetWiredStyle;
    this._externalPopupContent = presetManager.createLayout("vertical_list_view");
    this._externalPopupContent.spacing = presetWiredStyle.genericVerticalSpacing;
    if (referenceOnTargetSupported) {
      this._referenceVariableOnTargetGroup = presetManager.createCheckboxGroup(
        [new CheckboxOptionParam("${wiredfurni.params.variables.reference_value.same_holder}")],
        this.onReferenceVariableOnTargetChanged,
      );
      this._referenceOnTargetOption = this._referenceVariableOnTargetGroup.get(0);
      this._referenceOnTargetContainer = presetManager.createPaddedContainerPreset(
        this._referenceVariableOnTargetGroup,
        presetWiredStyle.genericHorizontalSpacing,
        0,
        presetWiredStyle.genericHorizontalSpacing,
        0,
      );
      this._referenceOnTargetSplitter = presetManager.createSplitter();
      this._externalPopupContent.addListItem(this._referenceOnTargetContainer.window);
      this._externalPopupContent.addListItem(this._referenceOnTargetSplitter.window);
    }
    this._picker = new NewVariablePicker(
      this._roomEvents,
      presetManager.createLayout("search_tree_dropdown"),
      variableFilter,
      this.onVariableChanged,
      presetWiredStyle,
    );
    this._picker.configureExternalPopup(anchor, this._externalPopupContent, false);
  }
  init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, t, r) {
    r |= 0;
    this._suppressCallbacks = true;
    try {
      this._selectedSourceType = r | 0;
      this._picker.init(unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1, t, r);
      this._targetSelector?.select(r);
    } finally {
      this._suppressCallbacks = false;
    }
    this.refreshSourceVisibility();
  }
  reinitTargets(e, t) {
    t |= 0;
    this._suppressCallbacks = true;
    try {
      this._selectedSourceType = t | 0;
      this._targetOptions = e == null ? [] : e.concat();
      this.refreshTargetSelector(t);
      this._picker.variableTarget = t;
    } finally {
      this._suppressCallbacks = false;
    }
    this.resizeHeader();
    this.refreshSourceVisibility();
  }
  attachInputSource(e, inputSourceControl) {
    if (this._variableSourceSection != null) return;
    this._inputSourceControl = inputSourceControl;
    let sectionParam = new SectionParam();
    sectionParam.titleTextColor = this._presetWiredStyle.softTextColor;
    for (let s of inputSourceControl.dualPickHeaderOptions) sectionParam.addHeaderOption(s);
    let a = inputSourceControl.staticHeight(
      this._presetWiredStyle.inputSourceListMinHeight + 2 * this._presetWiredStyle.LRContainerTopBottomPadding,
    );
    this._variableSourceSection = this._presetManager.createSection(
      ValueOrVariablePopupPreset.VARIABLE_SOURCE_TITLE,
      a,
      sectionParam,
    );
    inputSourceControl.layoutRefreshCallback = () => this._variableSourceSection.refreshAlignments();
    this._variableSourceSection.splitterVisible = false;
    this._variableSourceContainer = this._presetManager.createPaddedContainerPreset(
      this._variableSourceSection,
      this._presetWiredStyle.genericHorizontalSpacing,
      this._presetWiredStyle.genericVerticalSpacing,
      this._presetWiredStyle.genericHorizontalSpacing,
      0,
    );
    this._variableSourceSplitter = this._presetManager.createSplitter();
    this._externalPopupContent.addListItemAt(this._variableSourceContainer.window, 0);
    this._externalPopupContent.addListItemAt(this._variableSourceSplitter.window, 1);
    this.refreshTargetSelector(this._selectedSourceType);
    this.applyReferenceVariableOnTargetState();
    this.resizeHeader();
    this.refreshSourceVisibility();
  }
  updateReferenceVariableOnTargetState(e, t, r) {
    if (this._referenceOnTargetSupported) {
      this._referenceOnTargetSelected = !!e;
      this._referenceOnTargetAvailable = !!t;
      this._referenceSourceLocked = !!r;
      this.applyReferenceVariableOnTargetState();
    }
  }
  syncTarget(e) {
    e |= 0;
    this._suppressCallbacks = true;
    try {
      this._selectedSourceType = e | 0;
      this._targetSelector?.select(e);
      this._picker.variableTarget = e;
    } finally {
      this._suppressCallbacks = false;
    }
    this.refreshSourceVisibility();
  }
  refreshSourceVisibility() {
    if (!ValueOrVariablePopupPreset.isEffectivelyAvailable(this._anchor)) {
      this._picker.hideExpanded();
      return;
    }
    if (this._variableSourceSection != null) {
      this._variableSourceSection.visible = true;
    }
    this.applyReferenceVariableOnTargetState();
  }
  toggle() {
    this.refreshSourceVisibility();
    if (ValueOrVariablePopupPreset.isEffectivelyAvailable(this._anchor)) {
      this.resizeHeader();
      this._picker.toggleExpanded();
    }
  }
  hide() {
    this._picker.hideExpanded();
  }
  get selected() {
    return this._picker.selected;
  }
  get eligibleVariables() {
    let e = [];
    if (this._picker.filteredVariables == null) return e;
    for (let t of this._picker.filteredVariables)
      if (this._variableFilter == null || this._variableFilter(t)) {
        e.push(t);
      }
    return e;
  }
  selectSilently(wiredVariable) {
    this._suppressCallbacks = true;
    try {
      this._picker.select(wiredVariable, true);
    } finally {
      this._suppressCallbacks = false;
    }
  }
  get finalizeSelection() {
    let selected = this.selected;
    this._picker.finalize();
    return selected == null ? WiredVariable.NO_VARIABLE_ID : selected.variableId;
  }
  set sourceType(selectedSourceType) {
    selectedSourceType |= 0;
    if (!(this._suppressCallbacks || this._referenceSourceLocked || selectedSourceType === this._selectedSourceType)) {
      this._selectedSourceType = selectedSourceType;
      this._onChangeSourceType?.(selectedSourceType);
      this._suppressCallbacks = true;
      try {
        this._picker.variableTarget = selectedSourceType;
      } finally {
        this._suppressCallbacks = false;
      }
      this.refreshSourceVisibility();
      this._onChangeVariable?.(this._picker.selected, false);
    }
  }
  onVariableChanged = __name((e) => {
    if (!this._suppressCallbacks) {
      this._onChangeVariable?.(e, true);
      if (e != null) {
        this._picker.hideExpanded();
      }
    }
  }, "onVariableChanged");
  onReferenceVariableOnTargetChanged = __name((e, t) => {
    if (!(this._suppressCallbacks || this._onReferenceOnTargetChange == null)) {
      this._onReferenceOnTargetChange(t);
    }
  }, "onReferenceVariableOnTargetChanged");
  applyReferenceVariableOnTargetState() {
    if (!this._referenceOnTargetSupported) return;
    let suppressCallbacks = this._suppressCallbacks;
    this._suppressCallbacks = true;
    try {
      this._referenceOnTargetOption.selected = this._referenceOnTargetSelected;
    } finally {
      this._suppressCallbacks = suppressCallbacks;
    }
    this._referenceVariableOnTargetGroup.disabled = !this._referenceOnTargetAvailable;
    if (this._targetSelector != null) {
      this._targetSelector.disabled = this._referenceSourceLocked;
    }
    if (this._variableSourceSection != null) {
      this._variableSourceSection.visible = true;
      this._variableSourceSection.disabled = this._referenceSourceLocked;
    }
  }
  refreshTargetSelector(e) {
    let t = this._targetTitle != null && this._targetOptions != null && this._targetOptions.length > 1;
    if (this._variableSourceSection != null) {
      if (this._targetSection != null) {
        this.removeTargetSection();
      }
      if (!t) {
        if (this._targetSelector != null) {
          this._targetSelector.visible = false;
        }
        this.applyReferenceVariableOnTargetState();
        return;
      }
      if (this._targetSelector == null) {
        this._targetSelector = this._presetManager.createSourceTypeSelector(
          new SourceTypeSelectorParam(this._targetOptions, this, e),
        );
        this._variableSourceSection.addHeaderOption(this._targetSelector);
      } else {
        this._targetSelector.reinit(this._targetOptions, e);
      }
      this._targetSelector.visible = true;
      this.applyReferenceVariableOnTargetState();
      return;
    }
    if (!t) {
      this.removeTargetSection();
      return;
    }
    if (this._targetSection == null) {
      this._targetSelector = this._presetManager.createSourceTypeSelector(
        new SourceTypeSelectorParam(this._targetOptions, this, e),
      );
      this._targetSection = this._presetManager.createSection(this._targetTitle, this._targetSelector);
      this._targetSection.splitterVisible = false;
      this._externalPopupContent.addListItemAt(this._targetSection.window, 0);
    } else {
      this._targetSelector.reinit(this._targetOptions, e);
    }
    this.applyReferenceVariableOnTargetState();
  }
  removeTargetSection() {
    if (this._targetSection != null) {
      this._externalPopupContent.removeListItem(this._targetSection.window);
      this._targetSection.dispose();
      this._targetSection = null;
      this._targetSelector = null;
    }
  }
  resizeHeader() {
    this._externalPopupContent.width = this._anchor.width;
    this._targetSection?.resizeToWidth(this._anchor.width);
    if (this._variableSourceContainer != null) {
      this._variableSourceContainer.resizeToWidth(this._anchor.width);
      this._variableSourceSplitter.resizeToWidth(this._anchor.width);
    }
    if (this._referenceOnTargetContainer != null) {
      this._referenceOnTargetContainer.resizeToWidth(this._anchor.width);
      this._referenceOnTargetSplitter.resizeToWidth(this._anchor.width);
    }
  }
  static isEffectivelyAvailable(windowModel) {
    let t = windowModel;
    for (; t != null;) {
      if (!t.visible || !t.isEnabled()) return false;
      if (t === t.desktop) return true;
      t = t.parent;
    }
    return false;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._picker.width = e | 0;
    this.resizeHeader();
  }
  get window() {
    return this._picker.window;
  }
  get childPresets() {
    let e = [];
    for (let t of [
      this._targetSection,
      this._variableSourceContainer,
      this._variableSourceSplitter,
      this._referenceOnTargetContainer,
      this._referenceOnTargetSplitter,
    ])
      if (t != null) {
        e.push(t);
      }
    return e;
  }
  dispose() {
    if (!this.disposed) {
      this.hide();
      if (this._inputSourceControl != null) {
        this._inputSourceControl.layoutRefreshCallback = null;
      }
      this._picker.dispose();
      this._picker = null;
      super.dispose();
      this._externalPopupContent.dispose();
      this._anchor = null;
      this._variableFilter = null;
      this._onChangeVariable = null;
      this._onChangeSourceType = null;
      this._onReferenceOnTargetChange = null;
      this._targetTitle = null;
      this._targetOptions = null;
      this._externalPopupContent = null;
      this._targetSelector = null;
      this._targetSection = null;
      this._inputSourceControl = null;
      this._variableSourceSection = null;
      this._variableSourceContainer = null;
      this._variableSourceSplitter = null;
      this._referenceVariableOnTargetGroup = null;
      this._referenceOnTargetOption = null;
      this._referenceOnTargetContainer = null;
      this._referenceOnTargetSplitter = null;
    }
  }
};
