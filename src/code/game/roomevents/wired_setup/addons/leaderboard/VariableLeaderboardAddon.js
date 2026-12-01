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
  buildInputs(e, t, r) {
    let a = new TextParam(TextParam.MODE_MULTILINE);
    a.textColor = t.redTextColor;
    this._configWarningText = e.createText("", a);
    this._configWarningText.visible = false;
    let s = new TextParam(TextParam.MODE_STRETCH);
    let o = e.createText("${wiredfurni.params.variable_leaderboard.title}", s);
    let d = e.createText("${wiredfurni.params.variable_leaderboard.description}", s);
    let c = Math.max(o.width, d.width) | 0;
    o.width = d.width = c;
    this._titleInput = e.createTextInput(new TextInputParam("", VariableLeaderboardConfigCodec.MAX_TITLE_LENGTH));
    this._descriptionInput = e.createTextInput(
      new TextInputParam("", VariableLeaderboardConfigCodec.MAX_DESCRIPTION_LENGTH),
    );
    this._titleInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInformationChanged);
    this._descriptionInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInformationChanged);
    let f = new TextParam(TextParam.MODE_OVERFLOW);
    let l = e.createText("${wiredfurni.params.variable_leaderboard.section.sorting}", f);
    let b = e.createText("${wiredfurni.params.variable_leaderboard.entries_per_page}", s);
    b.width = Math.max(80, b.width);
    this._sortSelector = e.createDropdown(new DropdownParam("", [], (v) => this.onSortChanged(v)));
    let _ = VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.map(
      (v, w) => new ExpandableDropdownOption(w, String(v)),
    );
    this._pageSizeDropdown = e.createDropdown(new DropdownParam("", _, (v) => this.onPageSizeChanged(v), "", b.width));
    let u = e.createSimpleListView(true, [
      e.createSimpleListView(false, [l, b]),
      e.createSimpleListView(false, [this._sortSelector, this._pageSizeDropdown], true),
    ]);
    u.spacing = 2;
    let p = e.createSimpleListView(true, [
      this._configWarningText,
      e.createSimpleListView(false, [o, this._titleInput], true),
      e.createSimpleListView(false, [d, this._descriptionInput], true),
      u,
    ]);
    this._columnsPreset = e.createVariableLeaderboardColumnsPreset((v) => this.onColumnsChanged(v));
    let m = this.buildFilter(e);
    this._displayOverridesPreset = e.createVariableLeaderboardMultiVariablePreset((v) =>
      this.onDisplayOverridesChanged(v),
    );
    this._locationPreset = e.createVariableLeaderboardLocationPreset();
    r.addElements(
      e.createSection("${wiredfurni.params.variable_leaderboard.section.general}", p),
      e.createSection("${wiredfurni.params.variable_leaderboard.section.columns}", this._columnsPreset),
      e.createSection(
        "${wiredfurni.params.variable_leaderboard.section.multi_variable}",
        this._displayOverridesPreset,
        SectionParam.COLLAPSED,
      ),
      e.createSection("${wiredfurni.params.variable_leaderboard.section.filter}", m, SectionParam.COLLAPSED),
      e.createSection("${wiredfurni.params.variable_leaderboard.section.location}", this._locationPreset),
    );
  }
  buildFilter(e) {
    this._filterVariableSection = e.createChooseVariableSection(
      -1,
      null,
      VariableLeaderboardAddon.isEligibleFilterVariable,
      (r) => this.onFilterVariableChanged(r),
      "${wiredfurni.params.variable_leaderboard.filter.variable}",
    );
    this._filterOperandSection = e.createValueOrVariableSection(
      0,
      [VariableExtraSourceTypes.GLOBAL_SOURCE],
      "${wiredfurni.params.variable_leaderboard.filter.operand}",
      -2147483648,
      2147483647,
    );
    this._filterOperandSection.splitterVisible = false;
    this._filterOperandSection.headerVisible = false;
    this._comparisonEnabledCheckbox = e.createCheckboxGroup(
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
    let t = e.createSimpleListView(true, [this._filterVariableSection, this._comparisonEnabledCheckbox]);
    this._filterEnabledCheckbox = e.createCheckboxGroup(
      [new CheckboxOptionParam("${wiredfurni.params.variable_leaderboard.filter.enabled}", 0, null, t)],
      () => this.onFilterEnabledChanged(),
    );
    return this._filterEnabledCheckbox;
  }
  onEditStart(e) {
    this._locationPreset.endEdit();
    this.clearEditState();
    if (e != null) {
      let t = e.wiredContext;
      if (t != null) {
        this._context = t.variableLeaderboardContext;
        this._allVariables = t.roomVariablesList;
      }
      try {
        this._config = VariableLeaderboardConfigCodec.decodeParams(e.intParams, e.variableIds, e.stringParam);
        if (this._context != null && e.stringParam.length === 0) {
          this._config.setLocation(
            new VariableLeaderboardLocationData(this._context.physicalTileX, this._context.physicalTileY, 0, 0),
          );
        }
      } catch (r) {
        if (!(r instanceof ArgumentError)) throw r;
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
      this._locationPreset.beginEdit(this.roomEvents.variableLeaderboardController, this._context, this._config, (e) =>
        this.onLocationChanged(e),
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
    } catch (e) {
      if (!(e instanceof ArgumentError)) throw e;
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
  initializeFilter(e) {
    this._filterEnabledCheckbox.get(0).selected = e.filterEnabled;
    this._comparisonEnabledCheckbox.get(0).selected = e.comparisonEnabled;
    let t = this._allVariables == null ? BaseVariableList.EMPTY : this._allVariables;
    this._filterVariableSection.init(t, e.filterVariableId, WiredVariableTarget.USER);
    let r =
      e.operandKind === VariableLeaderboardConfig.OPERAND_VARIABLE
        ? ValueOrVariableSection.OPTION_VARIABLE
        : ValueOrVariableSection.OPTION_LITERAL;
    let a = this.literalValueForForm(e.literal);
    this._filterOperandSection.init(t, e.globalOperandVariableId, VariableExtraSourceTypes.GLOBAL_SOURCE, r, a);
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
  onColumnsChanged(e) {
    if (!this._refreshing && this._config != null) {
      this._config.setColumns(e);
      this.configChanged();
    }
  }
  onSortChanged(e) {
    if (!(this._refreshing || this._config == null || e == null)) {
      this._config.setSortMode(e.id);
      this.configChanged();
      this._refreshing = true;
      this.initializeSort(e.id);
      this._refreshing = false;
    }
  }
  onFilterEnabledChanged() {
    if (!this._refreshing) {
      this.syncFilterFromForm();
      this.refreshFilterState();
    }
  }
  onFilterVariableChanged(e) {
    if (!(this._refreshing || this._syncingFilter || this._config == null)) {
      if (this._comparisonEnabledCheckbox.get(0).selected && (e == null || !e.hasValue)) {
        this._refreshing = true;
        this._comparisonEnabledCheckbox.get(0).selected = false;
        this._refreshing = false;
      }
      this.syncFilterFromForm(e == null ? VariableLeaderboardAddon.NULL_VARIABLE_ID : e.variableId);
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
    let e = this._filterEnabledCheckbox.get(0).selected;
    this._filterEnabledCheckbox.get(0).disabled = !e && !this.hasEligibleFilterVariable();
    this._filterEnabledCheckbox.get(0).updateDisabledState();
    let t = this._comparisonEnabledCheckbox.get(0).selected;
    this._comparisonEnabledCheckbox.get(0).disabled = !e || (!t && !this.selectedFilterHasValue());
    this._comparisonEnabledCheckbox.get(0).updateDisabledState();
  }
  onPageSizeChanged(e) {
    if (!this._refreshing && this._config != null && e != null) {
      this._config.setPageSizeOption(e.id);
      this.configChanged();
    }
  }
  onDisplayOverridesChanged(e) {
    if (!this._refreshing && this._config != null) {
      this._config.setDisplayOverrides(e);
      this.configChanged();
    }
  }
  onLocationChanged(e) {
    if (!(this._config == null || e == null)) {
      this._config.setLocation(e);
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
      } catch (e) {
        if (!(e instanceof ArgumentError)) throw e;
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
  static isEligibleFilterVariable(e) {
    return e.variableTarget === WiredVariableTarget.USER && e.isPersisted && !e.requiresExecutionContext;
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
