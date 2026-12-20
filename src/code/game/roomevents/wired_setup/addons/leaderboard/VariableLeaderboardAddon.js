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
    let stretchTextParam = new TextParam(TextParam.MODE_STRETCH);
    let text = presetManager.createText("${wiredfurni.params.variable_leaderboard.title}", stretchTextParam);
    let descriptionLabel = presetManager.createText(
      "${wiredfurni.params.variable_leaderboard.description}",
      stretchTextParam,
    );
    let labelWidth = Math.max(text.width, descriptionLabel.width) | 0;
    text.width = descriptionLabel.width = labelWidth;
    this._titleInput = presetManager.createTextInput(
      new TextInputParam("", VariableLeaderboardConfigCodec.MAX_TITLE_LENGTH),
    );
    this._descriptionInput = presetManager.createTextInput(
      new TextInputParam("", VariableLeaderboardConfigCodec.MAX_DESCRIPTION_LENGTH),
    );
    this._titleInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInformationChanged);
    this._descriptionInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInformationChanged);
    let overflowTextParam = new TextParam(TextParam.MODE_OVERFLOW);
    let sortingLabel = presetManager.createText(
      "${wiredfurni.params.variable_leaderboard.section.sorting}",
      overflowTextParam,
    );
    let entriesPerPageText = presetManager.createText(
      "${wiredfurni.params.variable_leaderboard.entries_per_page}",
      stretchTextParam,
    );
    entriesPerPageText.width = Math.max(80, entriesPerPageText.width);
    this._sortSelector = presetManager.createDropdown(new DropdownParam("", [], (event) => this.onSortChanged(event)));
    let pageSizeOptions = VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.map(
      (size, index) => new ExpandableDropdownOption(index, String(size)),
    );
    this._pageSizeDropdown = presetManager.createDropdown(
      new DropdownParam("", pageSizeOptions, (event) => this.onPageSizeChanged(event), "", entriesPerPageText.width),
    );
    let simpleListView = presetManager.createSimpleListView(true, [
      presetManager.createSimpleListView(false, [sortingLabel, entriesPerPageText]),
      presetManager.createSimpleListView(false, [this._sortSelector, this._pageSizeDropdown], true),
    ]);
    simpleListView.spacing = 2;
    let generalList = presetManager.createSimpleListView(true, [
      this._configWarningText,
      presetManager.createSimpleListView(false, [text, this._titleInput], true),
      presetManager.createSimpleListView(false, [descriptionLabel, this._descriptionInput], true),
      simpleListView,
    ]);
    this._columnsPreset = presetManager.createVariableLeaderboardColumnsPreset((event) => this.onColumnsChanged(event));
    let filterSection = this.buildFilter(presetManager);
    this._displayOverridesPreset = presetManager.createVariableLeaderboardMultiVariablePreset((event) =>
      this.onDisplayOverridesChanged(event),
    );
    this._locationPreset = presetManager.createVariableLeaderboardLocationPreset();
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.variable_leaderboard.section.general}", generalList),
      presetManager.createSection("${wiredfurni.params.variable_leaderboard.section.columns}", this._columnsPreset),
      presetManager.createSection(
        "${wiredfurni.params.variable_leaderboard.section.multi_variable}",
        this._displayOverridesPreset,
        SectionParam.COLLAPSED,
      ),
      presetManager.createSection(
        "${wiredfurni.params.variable_leaderboard.section.filter}",
        filterSection,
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
    let encodedConfig = this.currentEncodedConfig();
    return encodedConfig == null ? [] : encodedConfig.intParams.concat();
  }
  readVariableIdsFromForm() {
    let encodedConfig = this.currentEncodedConfig();
    return encodedConfig == null ? [] : encodedConfig.variableIds.concat();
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
    for (let column of this._config.columns)
      if (column.label.length < VariableLeaderboardConfigCodec.MIN_COLUMN_LABEL_LENGTH)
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
    let config = this._config == null ? this.fallbackConfig() : this._config;
    this._titleInput.text = config.title;
    this._descriptionInput.text = config.description;
    this._columnsPreset.initialize(config.columns, this._valueChoicesAvailable);
    this.initializeSort(config.sortMode);
    this._pageSizeDropdown.selectedId = config.pageSizeOption;
    this.initializeFilter(config);
    this.refreshGeneralWarning();
    this._displayOverridesPreset.initialize(this._context, config);
    if (this._config != null) {
      this._config.setDisplayOverrides(this._displayOverridesPreset.displayOverrides);
    }
    this._locationPreset.initialize(
      config.location,
      this._context != null && !this._invalidConfiguration,
      this.published,
    );
    this._refreshing = false;
  }
  refreshGeneralWarning() {
    let warningText = "";
    if (this._invalidConfiguration) {
      warningText = "${wiredfurni.params.variable_leaderboard.warning.invalid_configuration}";
    } else {
      if (this._context == null) {
        warningText = "${wiredfurni.params.variable_leaderboard.warning.missing_context}";
      } else {
        if (this._noPersistentUser) {
          warningText = "${wiredfurni.params.variable_leaderboard.warning.no_persistent_user}";
        } else {
          if (this._tooManyChoices) {
            warningText = "${wiredfurni.params.variable_leaderboard.warning.too_many_choices}";
          }
        }
      }
    }
    this._configWarningText.text = warningText;
    this._configWarningText.visible = warningText.length > 0;
  }
  initializeSort(sortMode) {
    this._sortSelector.reinit(this.sortOptions(sortMode), sortMode);
  }
  initializeFilter(variableLeaderboardConfig) {
    this._filterEnabledCheckbox.get(0).selected = variableLeaderboardConfig.filterEnabled;
    this._comparisonEnabledCheckbox.get(0).selected = variableLeaderboardConfig.comparisonEnabled;
    let variables = this._allVariables == null ? BaseVariableList.EMPTY : this._allVariables;
    this._filterVariableSection.init(variables, variableLeaderboardConfig.filterVariableId, WiredVariableTarget.USER);
    let operandOption =
      variableLeaderboardConfig.operandKind === VariableLeaderboardConfig.OPERAND_VARIABLE
        ? ValueOrVariableSection.OPTION_VARIABLE
        : ValueOrVariableSection.OPTION_LITERAL;
    let literalValue = this.literalValueForForm(variableLeaderboardConfig.literal);
    this._filterOperandSection.init(
      variables,
      variableLeaderboardConfig.globalOperandVariableId,
      VariableExtraSourceTypes.GLOBAL_SOURCE,
      operandOption,
      literalValue,
    );
    this.refreshFilterState();
  }
  updateCapabilities() {
    this._valueChoicesAvailable = false;
    let persistentCount = 0;
    if (this._context != null)
      for (let choice of this._context.choices)
        if (choice.persistent) {
          persistentCount++;
          this._valueChoicesAvailable = this._valueChoicesAvailable || choice.hasValue;
        }
    this._noPersistentUser = this._context != null && persistentCount === 0;
    this._tooManyChoices =
      this._context != null &&
      this._context.totalCandidateCount > VariableLeaderboardConfigCodec.MAX_SELECTABLE_CHOICES;
  }
  onInformationChanged = __name((...args) => {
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
  syncFilterFromForm(variableId = null) {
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
        let filterVariableId = variableId;
        if (filterVariableId == null) {
          filterVariableId = this._filterVariableSection.finalizeSelection;
          if (
            VariableLeaderboardAddon.isNullVariableId(filterVariableId) &&
            !VariableLeaderboardAddon.isNullVariableId(this._config.filterVariableId)
          ) {
            filterVariableId = this._config.filterVariableId;
          }
        }
        filterVariableId = VariableLeaderboardAddon.canonicalVariableId(filterVariableId);
        if (!this._comparisonEnabledCheckbox.get(0).selected) {
          this._config.setFilter(
            true,
            filterVariableId,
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
            filterVariableId,
            true,
            VariableLeaderboardConfig.OPERAND_VARIABLE,
            VariableLeaderboardAddon.canonicalVariableId(this._filterOperandSection.finalizeSelection),
            "",
          );
        } else {
          this._config.setFilter(
            true,
            filterVariableId,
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
    let comparisonSelected = this._comparisonEnabledCheckbox.get(0).selected;
    this._comparisonEnabledCheckbox.get(0).disabled =
      !selected || (!comparisonSelected && !this.selectedFilterHasValue());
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
  sortOptions(sortMode) {
    let options = [];
    if (this._valueChoicesAvailable || sortMode === VariableLeaderboardSortMode.HIGHEST_VALUE) {
      options.push(
        new ExpandableDropdownOption(
          VariableLeaderboardSortMode.HIGHEST_VALUE,
          "${wiredfurni.params.variable_leaderboard.sort.highest_value}",
        ),
      );
    }
    if (this._valueChoicesAvailable || sortMode === VariableLeaderboardSortMode.LOWEST_VALUE) {
      options.push(
        new ExpandableDropdownOption(
          VariableLeaderboardSortMode.LOWEST_VALUE,
          "${wiredfurni.params.variable_leaderboard.sort.lowest_value}",
        ),
      );
    }
    options.push(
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
    return options;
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
  literalValueForForm(literal) {
    if (literal.length === 0) return 0;
    let value = Number(literal);
    return value < -2147483648 || value > 2147483647 ? ((this._invalidConfiguration = true), 0) : value | 0;
  }
  hasEligibleFilterVariable() {
    if (this._allVariables == null || this._allVariables.variables == null) return false;
    for (let variable of this._allVariables.variables)
      if (
        variable.variableTarget === WiredVariableTarget.USER &&
        VariableLeaderboardAddon.isEligibleFilterVariable(variable)
      )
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
  static canonicalVariableId(variableId) {
    return this.isNullVariableId(variableId) ? this.NULL_VARIABLE_ID : variableId;
  }
  static isNullVariableId(variableId) {
    return (
      variableId == null ||
      variableId.length === 0 ||
      variableId === this.NULL_VARIABLE_ID ||
      variableId === WiredVariable.NO_VARIABLE_ID
    );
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
  localizedError(key, fallback) {
    return this.roomEvents.localization.getLocalization(key, fallback);
  }
  mergedSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  mergedSelections() {
    return [[0, 0]];
  }
  setMergedType(selectionIndex, mergedType) {
    this._filterOperandSection.target = VariableExtraSourceTypes.GLOBAL_SOURCE;
  }
  getMergedType(selectionIndex) {
    return VariableExtraSourceTypes.GLOBAL_SOURCE;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
