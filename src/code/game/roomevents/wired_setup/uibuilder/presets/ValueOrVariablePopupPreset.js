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
    if (IlluminaWiredStyle.palette(presetWiredStyle.name)) {
      this._externalPopupContent.background = true;
      this._externalPopupContent.color = (4278190080 | presetWiredStyle.backgroundColor) >>> 0;
    }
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
  init(
    unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
    initialVariableId,
    sourceType,
  ) {
    sourceType |= 0;
    this._suppressCallbacks = true;
    try {
      this._selectedSourceType = sourceType | 0;
      this._picker.init(
        unknownHabboCommunicationMessagesIncomingUserdefinedroomeventsWiredcontextParams1,
        initialVariableId,
        sourceType,
      );
      this._targetSelector?.select(sourceType);
    } finally {
      this._suppressCallbacks = false;
    }
    this.refreshSourceVisibility();
  }
  reinitTargets(targetOptions, sourceType) {
    sourceType |= 0;
    this._suppressCallbacks = true;
    try {
      this._selectedSourceType = sourceType | 0;
      this._targetOptions = targetOptions == null ? [] : targetOptions.concat();
      this.refreshTargetSelector(sourceType);
      this._picker.variableTarget = sourceType;
    } finally {
      this._suppressCallbacks = false;
    }
    this.resizeHeader();
    this.refreshSourceVisibility();
  }
  attachInputSource(title, inputSourceControl) {
    if (this._variableSourceSection != null) return;
    this._inputSourceControl = inputSourceControl;
    let sectionParam = new SectionParam();
    sectionParam.titleTextColor = this._presetWiredStyle.softTextColor;
    for (let headerOption of inputSourceControl.dualPickHeaderOptions) sectionParam.addHeaderOption(headerOption);
    let staticHeightPreset = inputSourceControl.staticHeight(
      this._presetWiredStyle.inputSourceListMinHeight + 2 * this._presetWiredStyle.LRContainerTopBottomPadding,
    );
    this._variableSourceSection = this._presetManager.createSection(
      ValueOrVariablePopupPreset.VARIABLE_SOURCE_TITLE,
      staticHeightPreset,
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
  updateReferenceVariableOnTargetState(selected, available, sourceLocked) {
    if (this._referenceOnTargetSupported) {
      this._referenceOnTargetSelected = !!selected;
      this._referenceOnTargetAvailable = !!available;
      this._referenceSourceLocked = !!sourceLocked;
      this.applyReferenceVariableOnTargetState();
    }
  }
  syncTarget(sourceType) {
    sourceType |= 0;
    this._suppressCallbacks = true;
    try {
      this._selectedSourceType = sourceType | 0;
      this._targetSelector?.select(sourceType);
      this._picker.variableTarget = sourceType;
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
    let variables = [];
    if (this._picker.filteredVariables == null) return variables;
    for (let variable of this._picker.filteredVariables)
      if (this._variableFilter == null || this._variableFilter(variable)) {
        variables.push(variable);
      }
    return variables;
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
  onVariableChanged = __name((variable) => {
    if (!this._suppressCallbacks) {
      this._onChangeVariable?.(variable, true);
      if (variable != null) {
        this._picker.hideExpanded();
      }
    }
  }, "onVariableChanged");
  onReferenceVariableOnTargetChanged = __name((component, selected) => {
    if (!(this._suppressCallbacks || this._onReferenceOnTargetChange == null)) {
      this._onReferenceOnTargetChange(selected);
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
  refreshTargetSelector(sourceType) {
    let multipleTargets = this._targetTitle != null && this._targetOptions != null && this._targetOptions.length > 1;
    if (this._variableSourceSection != null) {
      if (this._targetSection != null) {
        this.removeTargetSection();
      }
      if (!multipleTargets) {
        if (this._targetSelector != null) {
          this._targetSelector.visible = false;
        }
        this.applyReferenceVariableOnTargetState();
        return;
      }
      if (this._targetSelector == null) {
        this._targetSelector = this._presetManager.createSourceTypeSelector(
          new SourceTypeSelectorParam(this._targetOptions, this, sourceType),
        );
        this._variableSourceSection.addHeaderOption(this._targetSelector);
      } else {
        this._targetSelector.reinit(this._targetOptions, sourceType);
      }
      this._targetSelector.visible = true;
      this.applyReferenceVariableOnTargetState();
      return;
    }
    if (!multipleTargets) {
      this.removeTargetSection();
      return;
    }
    if (this._targetSection == null) {
      this._targetSelector = this._presetManager.createSourceTypeSelector(
        new SourceTypeSelectorParam(this._targetOptions, this, sourceType),
      );
      this._targetSection = this._presetManager.createSection(this._targetTitle, this._targetSelector);
      this._targetSection.splitterVisible = false;
      this._externalPopupContent.addListItemAt(this._targetSection.window, 0);
    } else {
      this._targetSelector.reinit(this._targetOptions, sourceType);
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
    let current = windowModel;
    for (; current != null;) {
      if (!current.visible || !current.isEnabled()) return false;
      if (current === current.desktop) return true;
      current = current.parent;
    }
    return false;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._picker.width = width | 0;
    this.resizeHeader();
  }
  get window() {
    return this._picker.window;
  }
  get childPresets() {
    let presets = [];
    for (let preset of [
      this._targetSection,
      this._variableSourceContainer,
      this._variableSourceSplitter,
      this._referenceOnTargetContainer,
      this._referenceOnTargetSplitter,
    ])
      if (preset != null) {
        presets.push(preset);
      }
    return presets;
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
