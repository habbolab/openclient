var VariableLeaderboardAddon = class VariableLeaderboardAddon extends DefaultAddonType {
  static {
    __name(this, "VariableLeaderboardAddon");
  }
  static NULL_VARIABLE_ID = VariableLeaderboardConfig.NULL_VARIABLE_ID;
  static INVALID_CONFIGURATION_LOCALIZATION = "wiredfurni.error.variable_leaderboard.invalid_configuration";
  _context = null;
  _allVariables = null;
  _config = null;
  _encodedConfig = null;
  _invalidConfiguration = false;
  _refreshing = false;
  _syncingFilter = false;
  _valueChoicesAvailable = false;
  _noPersistentUser = false;
  _tooManyChoices = false;
  _configWarningText;
  _titleInput;
  _descriptionInput;
  _columnsPreset;
  _sortSelector;
  _pageSizeDropdown;
  _filterEnabledCheckbox;
  _filterVariableSection;
  _comparisonEnabledCheckbox;
  _filterOperandSection;
  _displayOverridesPreset;
  _locationPreset;
  get code() {
    return AddonCodes.VARIABLE_LEADERBOARD;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get widthModifier() {
    return 1.35;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.redTextColor;
    this._configWarningText = presetManager.createText("", textParam);
    this._configWarningText.visible = false;
    let textParam2 = new TextParam(TextParam.MODE_STRETCH);
    let text = presetManager.createText("${wiredfurni.params.variable_leaderboard.title}", textParam2);
    let text2 = presetManager.createText("${wiredfurni.params.variable_leaderboard.description}", textParam2);
    let c = Math.max(text.width, text2.width) | 0;
    text.width = text2.width = c;
    this._titleInput = presetManager.createTextInput(
      new TextInputParam("", VariableLeaderboardConfigCodec.MAX_TITLE_LENGTH),
    );
    this._descriptionInput = presetManager.createTextInput(
      new TextInputParam("", VariableLeaderboardConfigCodec.MAX_DESCRIPTION_LENGTH),
    );
    this._titleInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInformationChanged);
    this._descriptionInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInformationChanged);
    let textParam3 = new TextParam(TextParam.MODE_OVERFLOW);
    let text3 = presetManager.createText("${wiredfurni.params.variable_leaderboard.section.sorting}", textParam3);
    let b = presetManager.createText("${wiredfurni.params.variable_leaderboard.entries_per_page}", textParam2);
    b.width = Math.max(80, b.width);
    this._sortSelector = presetManager.createDropdown(new DropdownParam("", [], (event) => this.onSortChanged(event)));
    let _ = VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.map(
      (v, w) => new ExpandableDropdownOption(w, String(v)),
    );
    this._pageSizeDropdown = presetManager.createDropdown(
      new DropdownParam("", _, (event) => this.onPageSizeChanged(event), "", b.width),
    );
    let simpleListView = presetManager.createSimpleListView(true, [
      presetManager.createSimpleListView(false, [text3, b]),
      presetManager.createSimpleListView(false, [this._sortSelector, this._pageSizeDropdown], true),
    ]);
    simpleListView.spacing = 2;
    let simpleListView2 = presetManager.createSimpleListView(true, [
      this._configWarningText,
      presetManager.createSimpleListView(false, [text, this._titleInput], true),
      presetManager.createSimpleListView(false, [text2, this._descriptionInput], true),
      simpleListView,
    ]);
    this._columnsPreset = presetManager.createVariableLeaderboardColumnsPreset((event) => this.onColumnsChanged(event));
    let m = this.buildFilter(presetManager);
    this._displayOverridesPreset = presetManager.createVariableLeaderboardMultiVariablePreset((event) =>
      this.onDisplayOverridesChanged(event),
    );
    this._locationPreset = presetManager.createVariableLeaderboardLocationPreset();
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.variable_leaderboard.section.general}", simpleListView2),
      presetManager.createSection("${wiredfurni.params.variable_leaderboard.section.columns}", this._columnsPreset),
      presetManager.createSection(
        "${wiredfurni.params.variable_leaderboard.section.multi_variable}",
        this._displayOverridesPreset,
        SectionParam.COLLAPSED,
      ),
      presetManager.createSection(
        "${wiredfurni.params.variable_leaderboard.section.filter}",
        m,
        SectionParam.COLLAPSED,
      ),
      presetManager.createSection("${wiredfurni.params.variable_leaderboard.section.location}", this._locationPreset),
    );
  }
  buildFilter(presetManager) {
    this._filterVariableSection = presetManager.createChooseVariableSection(
      -1,
      null,
      VariableLeaderboardAddon.isEligibleFilterVariable,
      (event) => this.onFilterVariableChanged(event),
      "${wiredfurni.params.variable_leaderboard.filter.variable}",
    );
    this._filterOperandSection = presetManager.createValueOrVariableSection(
      0,
      [VariableExtraSourceTypes.GLOBAL_SOURCE],
      "${wiredfurni.params.variable_leaderboard.filter.operand}",
      -2147483648,
      2147483647,
    );
    this._filterOperandSection.splitterVisible = false;
    this._filterOperandSection.headerVisible = false;
    this._comparisonEnabledCheckbox = presetManager.createCheckboxGroup(
      [
        new CheckboxOptionParam(
          "${wiredfurni.params.variable_leaderboard.filter.compare}",
          0,
          null,
          this._filterOperandSection,
        ),
      ],
      () => this.onComparisonEnabledChanged(),
    );
    let simpleListView = presetManager.createSimpleListView(true, [
      this._filterVariableSection,
      this._comparisonEnabledCheckbox,
    ]);
    this._filterEnabledCheckbox = presetManager.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.variable_leaderboard.filter.enabled}", 0, null, simpleListView)],
      () => this.onFilterEnabledChanged(),
    );
    return this._filterEnabledCheckbox;
  }
  onEditStart(triggerable) {
    this._locationPreset.endEdit();
    this.clearEditState();
    if (triggerable != null) {
      let wiredContext = triggerable.wiredContext;
      if (wiredContext != null) {
        this._context = wiredContext.variableLeaderboardContext;
        this._allVariables = wiredContext.roomVariablesList;
      }
      try {
        this._config = VariableLeaderboardConfigCodec.decodeParams(
          triggerable.intParams,
          triggerable.variableIds,
          triggerable.stringParam,
        );
        if (this._context != null && triggerable.stringParam.length === 0) {
          this._config.setLocation(
            new VariableLeaderboardLocationData(this._context.physicalTileX, this._context.physicalTileY, 0, 0),
          );
        }
      } catch (error) {
        if (!(error instanceof ArgumentError)) throw error;
        this._invalidConfiguration = true;
      }
    } else this._invalidConfiguration = true;
    this.updateCapabilities();
    this.initializeForm();
  }
  onEditInitialized() {
    this._filterVariableSection.onEditInitialized();
    this._filterOperandSection.onEditInitialized();
    !(this._context == null || this._invalidConfiguration || this._config == null) &&
      this._locationPreset.beginEdit(
        this.roomEvents.variableLeaderboardController,
        this._context,
        this._config,
        (event) => this.onLocationChanged(event),
      );
  }
  onEditEnd() {
    this._locationPreset.endEdit();
    super.onEditEnd();
  }
  readIntParamsFromForm() {
    let e = this.currentEncodedConfig();
    return e == null ? [] : e.intParams.concat();
  }
  readVariableIdsFromForm() {
    let e = this.currentEncodedConfig();
    return e == null ? [] : e.variableIds.concat();
  }
  readStringParamFromForm() {
    return this.currentEncodedConfig()?.stringParam ?? "";
  }
  validate() {
    if (this._invalidConfiguration || this._config == null) {
      this._encodedConfig = null;
      return this.invalidConfigurationMessage();
    }
    if (this._context == null) {
      this._encodedConfig = null;
      return this.localizedError(
        "wiredfurni.error.variable_leaderboard.missing_context",
        "Leaderboard information is unavailable. Close and reopen this Wired box.",
      );
    }
    this.syncFilterFromForm();
    if (this._config.title.length < VariableLeaderboardConfigCodec.MIN_TITLE_LENGTH)
      return this.localizedError("wiredfurni.error.variable_leaderboard.title_required", "Enter a leaderboard title.");
    for (let e of this._config.columns)
      if (e.label.length < VariableLeaderboardConfigCodec.MIN_COLUMN_LABEL_LENGTH)
        return this.localizedError(
          "wiredfurni.error.variable_leaderboard.column_name_length",
          "Column names must contain at least two characters.",
        );
    if (this._config.filterEnabled && VariableLeaderboardAddon.isNullVariableId(this._config.filterVariableId))
      return this.localizedError(
        "wiredfurni.error.variable_leaderboard.filter_required",
        "Select a filtering variable.",
      );
    if (
      this._config.comparisonEnabled &&
      this._config.operandKind === VariableLeaderboardConfig.OPERAND_VARIABLE &&
      VariableLeaderboardAddon.isNullVariableId(this._config.globalOperandVariableId)
    )
      return this.localizedError(
        "wiredfurni.error.variable_leaderboard.global_operand_required",
        "Select a global comparison variable.",
      );
    try {
      this._encodedConfig = VariableLeaderboardConfigCodec.encode(this._config);
      return null;
    } catch (error) {
      if (!(error instanceof ArgumentError)) throw error;
      this._encodedConfig = null;
      return this.invalidConfigurationMessage();
    }
  }
  initializeForm() {
    this._refreshing = true;
    let e = this._config == null ? this.fallbackConfig() : this._config;
    this._titleInput.text = e.title;
    this._descriptionInput.text = e.description;
    this._columnsPreset.initialize(e.columns, this._valueChoicesAvailable);
    this.initializeSort(e.sortMode);
    this._pageSizeDropdown.selectedId = e.pageSizeOption;
    this.initializeFilter(e);
    this.refreshGeneralWarning();
    this._displayOverridesPreset.initialize(this._context, e);
    if (this._config != null) {
      this._config.setDisplayOverrides(this._displayOverridesPreset.displayOverrides);
    }
    this._locationPreset.initialize(e.location, this._context != null && !this._invalidConfiguration, this.published);
    this._refreshing = false;
  }
  refreshGeneralWarning() {
    let e = "";
    if (this._invalidConfiguration) {
      e = "${wiredfurni.params.variable_leaderboard.warning.invalid_configuration}";
    } else {
      if (this._context == null) {
        e = "${wiredfurni.params.variable_leaderboard.warning.missing_context}";
      } else {
        if (this._noPersistentUser) {
          e = "${wiredfurni.params.variable_leaderboard.warning.no_persistent_user}";
        } else {
          if (this._tooManyChoices) {
            e = "${wiredfurni.params.variable_leaderboard.warning.too_many_choices}";
          }
        }
      }
    }
    this._configWarningText.text = e;
    this._configWarningText.visible = e.length > 0;
  }
  initializeSort(e) {
    this._sortSelector.reinit(this.sortOptions(e), e);
  }
  initializeFilter(variableLeaderboardConfig) {
    this._filterEnabledCheckbox.get(0).selected = variableLeaderboardConfig.filterEnabled;
    this._comparisonEnabledCheckbox.get(0).selected = variableLeaderboardConfig.comparisonEnabled;
    let t = this._allVariables == null ? BaseVariableList.EMPTY : this._allVariables;
    this._filterVariableSection.init(t, variableLeaderboardConfig.filterVariableId, WiredVariableTarget.USER);
    let r =
      variableLeaderboardConfig.operandKind === VariableLeaderboardConfig.OPERAND_VARIABLE
        ? ValueOrVariableSection.OPTION_VARIABLE
        : ValueOrVariableSection.OPTION_LITERAL;
    let a = this.literalValueForForm(variableLeaderboardConfig.literal);
    this._filterOperandSection.init(
      t,
      variableLeaderboardConfig.globalOperandVariableId,
      VariableExtraSourceTypes.GLOBAL_SOURCE,
      r,
      a,
    );
    this.refreshFilterState();
  }
  updateCapabilities() {
    this._valueChoicesAvailable = false;
    let e = 0;
    if (this._context != null)
      for (let t of this._context.choices)
        if (t.persistent) {
          e++;
          this._valueChoicesAvailable = this._valueChoicesAvailable || t.hasValue;
        }
    this._noPersistentUser = this._context != null && e === 0;
    this._tooManyChoices =
      this._context != null &&
      this._context.totalCandidateCount > VariableLeaderboardConfigCodec.MAX_SELECTABLE_CHOICES;
  }
  onInformationChanged = __name((...e) => {
    if (!this._refreshing && this._config != null) {
      this._config.setInformation(this._titleInput.text, this._descriptionInput.text);
      this.configChanged();
    }
  }, "onInformationChanged");
  onColumnsChanged(event) {
    if (!this._refreshing && this._config != null) {
      this._config.setColumns(event);
      this.configChanged();
    }
  }
  onSortChanged(expandableDropdownOption) {
    if (!(this._refreshing || this._config == null || expandableDropdownOption == null)) {
      this._config.setSortMode(expandableDropdownOption.id);
      this.configChanged();
      this._refreshing = true;
      this.initializeSort(expandableDropdownOption.id);
      this._refreshing = false;
    }
  }
  onFilterEnabledChanged() {
    if (!this._refreshing) {
      this.syncFilterFromForm();
      this.refreshFilterState();
    }
  }
  onFilterVariableChanged(wiredVariable) {
    if (!(this._refreshing || this._syncingFilter || this._config == null)) {
      if (this._comparisonEnabledCheckbox.get(0).selected && (wiredVariable == null || !wiredVariable.hasValue)) {
        this._refreshing = true;
        this._comparisonEnabledCheckbox.get(0).selected = false;
        this._refreshing = false;
      }
      this.syncFilterFromForm(
        wiredVariable == null ? VariableLeaderboardAddon.NULL_VARIABLE_ID : wiredVariable.variableId,
      );
      this.refreshFilterState();
    }
  }
  onComparisonEnabledChanged() {
    if (!this._refreshing) {
      this.syncFilterFromForm();
      this.refreshFilterState();
    }
  }
  syncFilterFromForm(e = null) {
    if (!(this._syncingFilter || this._config == null)) {
      this._syncingFilter = true;
      try {
        if (!this._filterEnabledCheckbox.get(0).selected) {
          this._config.setFilter(
            false,
            VariableLeaderboardAddon.NULL_VARIABLE_ID,
            false,
            VariableLeaderboardConfig.OPERAND_LITERAL,
            VariableLeaderboardAddon.NULL_VARIABLE_ID,
            "",
          );
          this.configChanged();
          return;
        }
        let r = e;
        if (r == null) {
          r = this._filterVariableSection.finalizeSelection;
          if (
            VariableLeaderboardAddon.isNullVariableId(r) &&
            !VariableLeaderboardAddon.isNullVariableId(this._config.filterVariableId)
          ) {
            r = this._config.filterVariableId;
          }
        }
        r = VariableLeaderboardAddon.canonicalVariableId(r);
        if (!this._comparisonEnabledCheckbox.get(0).selected) {
          this._config.setFilter(
            true,
            r,
            false,
            VariableLeaderboardConfig.OPERAND_LITERAL,
            VariableLeaderboardAddon.NULL_VARIABLE_ID,
            "",
          );
          this.configChanged();
          return;
        }
        if (this._filterOperandSection.option === ValueOrVariableSection.OPTION_VARIABLE) {
          this._config.setFilter(
            true,
            r,
            true,
            VariableLeaderboardConfig.OPERAND_VARIABLE,
            VariableLeaderboardAddon.canonicalVariableId(this._filterOperandSection.finalizeSelection),
            "",
          );
        } else {
          this._config.setFilter(
            true,
            r,
            true,
            VariableLeaderboardConfig.OPERAND_LITERAL,
            VariableLeaderboardAddon.NULL_VARIABLE_ID,
            String(this._filterOperandSection.numberValue),
          );
        }
        this.configChanged();
      } finally {
        this._syncingFilter = false;
      }
    }
  }
  refreshFilterState() {
    let selected = this._filterEnabledCheckbox.get(0).selected;
    this._filterEnabledCheckbox.get(0).disabled = !selected && !this.hasEligibleFilterVariable();
    this._filterEnabledCheckbox.get(0).updateDisabledState();
    let selected2 = this._comparisonEnabledCheckbox.get(0).selected;
    this._comparisonEnabledCheckbox.get(0).disabled = !selected || (!selected2 && !this.selectedFilterHasValue());
    this._comparisonEnabledCheckbox.get(0).updateDisabledState();
  }
  onPageSizeChanged(expandableDropdownOption) {
    if (!this._refreshing && this._config != null && expandableDropdownOption != null) {
      this._config.setPageSizeOption(expandableDropdownOption.id);
      this.configChanged();
    }
  }
  onDisplayOverridesChanged(event) {
    if (!this._refreshing && this._config != null) {
      this._config.setDisplayOverrides(event);
      this.configChanged();
    }
  }
  onLocationChanged(variableLeaderboardLocationData) {
    if (!(this._config == null || variableLeaderboardLocationData == null)) {
      this._config.setLocation(variableLeaderboardLocationData);
      this._encodedConfig = null;
    }
  }
  sortOptions(e) {
    let t = [];
    if (this._valueChoicesAvailable || e === VariableLeaderboardSortMode.HIGHEST_VALUE) {
      t.push(
        new ExpandableDropdownOption(
          VariableLeaderboardSortMode.HIGHEST_VALUE,
          "${wiredfurni.params.variable_leaderboard.sort.highest_value}",
        ),
      );
    }
    if (this._valueChoicesAvailable || e === VariableLeaderboardSortMode.LOWEST_VALUE) {
      t.push(
        new ExpandableDropdownOption(
          VariableLeaderboardSortMode.LOWEST_VALUE,
          "${wiredfurni.params.variable_leaderboard.sort.lowest_value}",
        ),
      );
    }
    t.push(
      new ExpandableDropdownOption(
        VariableLeaderboardSortMode.OLDEST_CREATION,
        "${wiredfurni.params.variable_leaderboard.sort.oldest_creation}",
      ),
      new ExpandableDropdownOption(
        VariableLeaderboardSortMode.LATEST_CREATION,
        "${wiredfurni.params.variable_leaderboard.sort.latest_creation}",
      ),
      new ExpandableDropdownOption(
        VariableLeaderboardSortMode.OLDEST_UPDATE,
        "${wiredfurni.params.variable_leaderboard.sort.oldest_update}",
      ),
      new ExpandableDropdownOption(
        VariableLeaderboardSortMode.LATEST_UPDATE,
        "${wiredfurni.params.variable_leaderboard.sort.latest_update}",
      ),
    );
    return t;
  }
  configChanged() {
    this._encodedConfig = null;
    this._locationPreset.updateEditDraft(this._config);
  }
  currentEncodedConfig() {
    if (this._invalidConfiguration || this._context == null || this._config == null) return null;
    if (this._encodedConfig == null) {
      this.syncFilterFromForm();
      try {
        this._encodedConfig = VariableLeaderboardConfigCodec.encode(this._config);
      } catch (error) {
        if (!(error instanceof ArgumentError)) throw error;
        return null;
      }
    }
    return this._encodedConfig;
  }
  clearEditState() {
    this._context = null;
    this._allVariables = null;
    this._config = null;
    this._encodedConfig = null;
    this._invalidConfiguration = false;
  }
  fallbackConfig() {
    return new VariableLeaderboardConfig(
      "",
      "",
      [
        new VariableLeaderboardColumnData(
          VariableLeaderboardColumnType.USERNAME,
          "Username",
          VariableLeaderboardColumnData.WIDTH_XL,
        ),
        new VariableLeaderboardColumnData(
          VariableLeaderboardColumnType.VALUE,
          "Value",
          VariableLeaderboardColumnData.WIDTH_SMALL,
        ),
      ],
      VariableLeaderboardSortMode.HIGHEST_VALUE,
      false,
      VariableLeaderboardAddon.NULL_VARIABLE_ID,
      false,
      VariableLeaderboardConfig.OPERAND_LITERAL,
      VariableLeaderboardAddon.NULL_VARIABLE_ID,
      "",
      {},
      new VariableLeaderboardLocationData(0, 0, 0, 0),
    );
  }
  literalValueForForm(e) {
    if (e.length === 0) return 0;
    let t = Number(e);
    return t < -2147483648 || t > 2147483647 ? ((this._invalidConfiguration = true), 0) : t | 0;
  }
  hasEligibleFilterVariable() {
    if (this._allVariables == null || this._allVariables.variables == null) return false;
    for (let e of this._allVariables.variables)
      if (e.variableTarget === WiredVariableTarget.USER && VariableLeaderboardAddon.isEligibleFilterVariable(e))
        return true;
    return false;
  }
  selectedFilterHasValue() {
    return this._filterVariableSection.selected != null && this._filterVariableSection.selected.hasValue;
  }
  static isEligibleFilterVariable(wiredVariable) {
    return (
      wiredVariable.variableTarget === WiredVariableTarget.USER &&
      wiredVariable.isPersisted &&
      !wiredVariable.requiresExecutionContext
    );
  }
  static canonicalVariableId(e) {
    return this.isNullVariableId(e) ? this.NULL_VARIABLE_ID : e;
  }
  static isNullVariableId(e) {
    return e == null || e.length === 0 || e === this.NULL_VARIABLE_ID || e === WiredVariable.NO_VARIABLE_ID;
  }
  get published() {
    return this._context != null && this._context.published;
  }
  invalidConfigurationMessage() {
    return this.localizedError(
      VariableLeaderboardAddon.INVALID_CONFIGURATION_LOCALIZATION,
      "Invalid leaderboard configuration.",
    );
  }
  localizedError(e, t) {
    return this.roomEvents.localization.getLocalization(e, t);
  }
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(e, t) {
    this._filterOperandSection.target = VariableExtraSourceTypes.GLOBAL_SOURCE;
  }
  getMergedType(e) {
    return VariableExtraSourceTypes.GLOBAL_SOURCE;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
