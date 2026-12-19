var UserDefinedRoomEventsCtrl = class UserDefinedRoomEventsCtrl {
  constructor(e) {
    this._roomEvents = e;
    this._roomObjectHighLighter = new RoomObjectHighLighter(e);
    this._presetManager = new PresetManager(e);
    this._wiredStyles.set(VolterWiredStyle.NAME, new VolterWiredStyle(e));
    this._wiredStyles.set(IlluminaWiredStyle.NAME, new IlluminaWiredStyle(e));
    this._wiredStyles.set(VolterYellowWiredStyle.NAME, new VolterYellowWiredStyle(e));
    this._wiredStyles.set(VolterBlueWiredStyle.NAME, new VolterBlueWiredStyle(e));
    this._wiredStyles.set(VolterGreenWiredStyle.NAME, new VolterGreenWiredStyle(e));
    this._wiredStyles.set(UbuntuWiredStyle.NAME, new UbuntuWiredStyle(e));
    this._preferredWiredStyle = this._wiredStyles.get(UserDefinedRoomEventsCtrl.STYLE_DEFAULT);
    this._activeWiredStyle = this._wiredStyles.get(VolterWiredStyle.NAME) ?? this._preferredWiredStyle;
  }
  static {
    __name(this, "UserDefinedRoomEventsCtrl");
  }
  static STYLE_DEFAULT = IlluminaWiredStyle.NAME;
  static UPDATE_MODE_NORMAL = 0;
  static UPDATE_MODE_SAVE = 1;
  static UPDATE_MODE_SAVE_INTO_OTHER = 2;
  static PICK_FURNIS_CAPTION_KEY = "wiredfurni.pickfurnis.caption";
  _triggerConfs = new TriggerConfs();
  _userDefinedRoomEventsCtrlActionTypes = new ActionTypes();
  _conditionTypes = new ConditionTypes();
  _addonTypes = new AddonTypes();
  _selectorTypes = new SelectorTypes();
  _variableTypes = new VariableTypes();
  _dualFurniPicking = false;
  _activeFurniPicks = 1;
  _stuffs1 = new Map();
  _stuffs2 = new Map();
  _editing = null;
  _editedElement = null;
  _roomObjectHighLighter;
  _changeConfirmed = false;
  _variablesCallback = null;
  _wiredStyles = new Map();
  _activeWiredStyle;
  _preferredWiredStyle;
  _presetManager;
  _configurationCache = new Map();
  _clipboard = new Map();
  _updateMode = UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL;
  _savedPositionX = Number.MIN_SAFE_INTEGER;
  _savedPositionY = Number.MIN_SAFE_INTEGER;
  _frame = null;
  _headerPreset = null;
  _selectorOptionsPreset = null;
  _furniPicksSectionPreset = null;
  _delayPreset = null;
  _advancedSettingsWrapperPreset = null;
  _conditionQuantifierOptions = null;
  _inputSourceClaimOwners = null;
  _formValidationSources = null;
  _inputSourceControls = null;
  _advancedInputSourceSections = null;
  _inputSourceTopologySignature = null;
  _footerPreset = null;
  _initialWidth = -1;
  stuffAdded(e) {
    if (this.activeStuffsDictionary.has(e)) {
      this._roomObjectHighLighter.show(e, this._dualFurniPicking, this._activeFurniPicks);
    }
  }
  stuffSelected(e) {
    if (
      this._frame == null ||
      this._editing == null ||
      this._frame.isCopyingIntoMode ||
      !this.isStuffSelectionMode() ||
      (!this._editing.allowWallFurni && e < 0)
    )
      return;
    let t = this.activeStuffsDictionary;
    if (t.has(e)) {
      t.delete(e);
      this._roomObjectHighLighter.hide(e, this._dualFurniPicking, this._activeFurniPicks);
    } else {
      if (this.activeStuffsArray.length < this._editing.furniLimit) {
        t.set(e, true);
        this._roomObjectHighLighter.show(e, this._dualFurniPicking, this._activeFurniPicks);
      }
    }
    this.onStuffsChanged();
  }
  stuffRemoved(e) {
    if (this._frame == null || this._editing == null) return;
    if (this._editing.id === e) {
      this.close();
      return;
    }
    let t = false;
    if (this._stuffs1.delete(e)) {
      t = true;
    }
    if (this._stuffs2.delete(e)) {
      t = true;
    }
    if (t) {
      this.onStuffsChanged();
    }
  }
  getStuffIds() {
    return Array.from(this._stuffs1.keys());
  }
  getStuffIds2() {
    return Array.from(this._stuffs2.keys());
  }
  clearStuffPicks() {
    this.hideFurniHighlights();
    this._stuffs1 = new Map();
    this._stuffs2 = new Map();
    this.onStuffsChanged();
  }
  resetToDefault() {
    if (this._editing != null) {
      this.savePosition();
      this._editing.intParams = this._editing.defaultIntParams.slice();
      this._editing.stringParam = "";
      this._editing.variableIds = this._editing.variableIds.map(() => "0");
      this._editing.stuffIds = [];
      this._editing.stuffIds2 = [];
      this._editing.furniSourceTypes = this._editing.inputSourcesConf.defaultFurniSources.slice();
      this._editing.userSourceTypes = this._editing.inputSourcesConf.defaultUserSources.slice();
      if (this._editing instanceof ActionDefinition) {
        this._editing.delayInPulses = 0;
      }
      if (this._editing instanceof ConditionDefinition) {
        this._editing.quantifierCode = 0;
      }
      if (this._editing instanceof SelectorDefinition) {
        this._editing.isFilter = false;
        this._editing.isInvert = false;
      }
      this.prepareForUpdate(this._editing);
      this.restorePositionAndActivate();
    }
  }
  createClipboardCopy() {
    if (this._editing == null || this._editedElement == null) return;
    let e = this.resolveHolder();
    if (e == null) return;
    let t = this.validateForm();
    if (t != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", t, 0, null);
      return;
    }
    let r = `${e.getKey()}-${this._editedElement.code}`;
    let a = new ClipboardWiredEntry(
      this.resolveIntParams(),
      this.resolveStringParam(),
      this.resolveVariableIds(),
      this.getStuffIds(),
      this.getStuffIds2(),
      this.resolveFurniSources(),
      this.resolveUserSources(),
    );
    if (this._editing instanceof ActionDefinition) {
      a.delayInPulses = this.getActionDelay();
    }
    if (this._editing instanceof ConditionDefinition) {
      a.quantifierCode = this.resolveQuantifier();
    }
    if (this._editing instanceof SelectorDefinition) {
      a.isFilter = this.isSelectorFilter();
      a.isInvert = this.isSelectorInvert();
    }
    this._clipboard.set(r, a);
    this._frame?.updateButtonDisabledStates();
    this.showWiredToast("${notification.wired.copied}");
  }
  pasteFromClipboard() {
    if (this._editing == null || this._editedElement == null) return;
    let e = `${this.resolveHolder().getKey()}-${this._editedElement.code}`;
    let t = this._clipboard.get(e);
    if (t != null) {
      this.savePosition();
      this._editing.intParams = t.intParams.slice();
      this._editing.stringParam = t.stringParam;
      this._editing.variableIds = t.variableIds.slice();
      this._editing.stuffIds = t.stuffIds.slice();
      this._editing.stuffIds2 = t.stuffIds2.slice();
      this._editing.furniSourceTypes = t.furniSourceTypes.slice();
      this._editing.userSourceTypes = t.userSourceTypes.slice();
      if (this._editing instanceof ActionDefinition) {
        this._editing.delayInPulses = t.delayInPulses;
      }
      if (this._editing instanceof ConditionDefinition) {
        this._editing.quantifierCode = t.quantifierCode;
      }
      if (this._editing instanceof SelectorDefinition) {
        this._editing.isFilter = t.isFilter;
        this._editing.isInvert = t.isInvert;
      }
      this.prepareForUpdate(this._editing);
      this.restorePositionAndActivate();
    }
  }
  hasCurrentElementInClipboard() {
    return this._editedElement == null || this._editing == null
      ? false
      : this._clipboard.has(`${this.resolveHolder().getKey()}-${this._editedElement.code}`);
  }
  get activeFurniPicks() {
    return this._activeFurniPicks;
  }
  set activeFurniPicks(e) {
    this._activeFurniPicks = e;
    for (let t of this._inputSourceControls ?? []) t.activeFurniPicksChanged();
  }
  resizeFrame() {
    if (this._frame != null && this._editedElement != null) {
      this._frame.resizeToWidth(this._editedElement.widthModifier * this._initialWidth);
    }
  }
  setMergedSourceType(e, t) {
    e |= 0;
    t |= 0;
    let r = false;
    for (let s of this._inputSourceControls ?? [])
      if (s.id === e && s.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE) {
        s.changeMergedType(t);
        r = true;
        break;
      }
    if (!r) {
      this._editedElement.setMergedType(e, t);
    }
    for (let s of this._advancedInputSourceSections ?? [])
      if (s.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE && s.id === e) {
        s.syncSourceType(this._editedElement.mergedSourceOptions(e), this._editedElement.getMergedType(e));
      }
    let a = this.findInputSourceClaimOwner(WiredInputSourcePicker.MERGED_SOURCE, e);
    if (a != null) {
      a.syncClaimedSourceType(this._editedElement.getMergedType(e));
      a.refreshClaimedSourceVisibility();
    }
  }
  updateSourceContainer(e, t) {
    e |= 0;
    t |= 0;
    for (let r of this._inputSourceControls ?? [])
      if (r.baseSourceType === e && r.id === t) {
        r.refresh(this._editing, this._editedElement);
      }
    this.findInputSourceClaimOwner(e, t)?.refreshClaimedSourceVisibility();
  }
  validateInputSourceClaims(e) {
    let t = new Set();
    let r = e.mergedSelections().length;
    for (let a of this._inputSourceClaimOwners ?? []) {
      let s = `${a.claimedBaseSourceType}:${a.claimedSourceId}`;
      if (t.has(s)) throw new Error(`Duplicate wired input source claim for ${s}`);
      t.add(s);
      if (
        a.claimedBaseSourceType === WiredInputSourcePicker.MERGED_SOURCE &&
        (a.claimedSourceId < 0 || a.claimedSourceId >= r)
      )
        throw new Error(
          `Wired input source claim has invalid merged source id ${a.claimedSourceId} (configured merged source count: ${r})`,
        );
    }
  }
  get hidePickFurniInstructions() {
    return this._editing == null || this._editedElement == null
      ? false
      : this._editedElement.forceHidePickFurniInstructions
        ? true
        : !this._editing.inputSourcesConf.isFurniSelectionDefault() && !this._editedElement.forceFurniSelection;
  }
  close() {
    if (this._editing != null && this._editedElement != null) {
      this._roomObjectHighLighter.unhighlightActiveWired(this._editing.id);
      this._editedElement.onEditEnd();
      this._editing = null;
      this._editedElement = null;
    }
    this.hideFurniHighlights();
    this._stuffs1 = new Map();
    this._stuffs2 = new Map();
    if (this._frame != null) {
      this.savePosition();
      for (let e of this._formValidationSources ?? []) e.hideDetachedWindows();
      this.hideFrame();
      this._headerPreset = null;
      this._selectorOptionsPreset = null;
      this._furniPicksSectionPreset = null;
      this._delayPreset = null;
      this._advancedSettingsWrapperPreset = null;
      this._conditionQuantifierOptions = null;
      this._inputSourceClaimOwners = null;
      this._formValidationSources = null;
      this._inputSourceControls = null;
      this._advancedInputSourceSections = null;
      this._inputSourceTopologySignature = null;
      this._footerPreset = null;
      this._initialWidth = -1;
      if (!this.useCache) {
        this._frame.dispose();
      }
      this._frame = null;
    }
    if (this._variablesCallback != null) {
      this._roomEvents.variablesSynchronizer.removeListener(this._variablesCallback);
      this._variablesCallback = null;
    }
  }
  prepareForUpdate(e) {
    if (e != null) {
      if (this._frame != null && this._editedElement != null && this._frame.isCopyingIntoMode) {
        if (this.resolveHolderFor(e).getElementByCode(e.code) === this._editedElement) {
          this.update(UserDefinedRoomEventsCtrl.UPDATE_MODE_SAVE_INTO_OTHER, e.id);
        } else {
          this.showWiredToast("${notification.wired.pasted_into_fail}");
        }
        return;
      }
      if (!this.synchronizeTriggerable(e)) {
        if (this._frame != null) {
          this.close();
        }
        this._editing = e;
        this._dualFurniPicking = e.inputSourcesConf.isDualFurniPickingMode();
        this._activeFurniPicks = 1;
        this._editedElement = this.resolveHolder().getElementByCode(this._editing.code);
        this._activeWiredStyle = this.determineActiveWiredStyle();
        if (!this.createWindow()) {
          this._editing = null;
          this._editedElement = null;
          return;
        }
        this._roomObjectHighLighter.highlightActiveWired(this._editing.id);
        this.hideFurniHighlights();
        this._stuffs1 = new Map(this._editing.stuffIds.map((t) => [t, true]));
        this._stuffs2 = new Map(this._editing.stuffIds2.map((t) => [t, true]));
        this._editedElement.onEditStart(this._editing);
        if (this._dualFurniPicking) {
          this._roomObjectHighLighter.showAll(this._stuffs1, true, 1);
          this._roomObjectHighLighter.showAll(this._stuffs2, true, 2);
        } else {
          this._roomObjectHighLighter.showAll(this._stuffs1, false, 0);
        }
        this.onEditStartUpdateCommonUI();
        this._editedElement.onEditInitialized();
        this.restorePositionAndActivate();
      }
    }
  }
  get isUsingAdvancedSettings() {
    if (this._editing == null || this._editedElement == null) return false;
    for (let e of this._advancedInputSourceSections ?? []) if (e.control.usesNonDefaultSelection) return true;
    return this._conditionQuantifierOptions != null && this._conditionQuantifierOptions.selected !== 0
      ? true
      : this._editedElement.usingCustomAdvancedSettings;
  }
  get wiredStyle() {
    return this._activeWiredStyle;
  }
  get presetManager() {
    return this._presetManager;
  }
  getStyleByName(e) {
    return this._wiredStyles.get(e) ?? null;
  }
  setPreferredWiredStyleByName(e) {
    if (e === this._preferredWiredStyle.name) return;
    let t = this._wiredStyles.get(e);
    if (t != null) {
      this.clearCache();
      this._preferredWiredStyle = t;
    }
  }
  onSaveFailure() {
    if (this._updateMode === UserDefinedRoomEventsCtrl.UPDATE_MODE_SAVE) {
      this._updateMode = UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL;
    }
    if (this._footerPreset != null) {
      this._footerPreset.saveButtonDisabled = false;
    }
  }
  onSaveSuccess() {
    if (this._updateMode === UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL) {
      this.close();
    } else {
      if (this._updateMode === UserDefinedRoomEventsCtrl.UPDATE_MODE_SAVE) {
        this.showWiredToast("${notification.wired.saved}");
      } else {
        if (this._updateMode === UserDefinedRoomEventsCtrl.UPDATE_MODE_SAVE_INTO_OTHER) {
          this.showWiredToast("${notification.wired.pasted_into}");
        }
      }
    }
    this._updateMode = UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL;
    if (this._footerPreset != null) {
      this._footerPreset.saveButtonDisabled = false;
    }
  }
  update(e = UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL, t = -1) {
    if (this._editing == null || this._editedElement == null) return;
    let r = this.validateForm();
    if (r != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", r, 0, null);
      return;
    }
    this._updateMode = e;
    if (t === -1) {
      t = this._editing.id;
    }
    this.storeFormInEdited();
    if (this._footerPreset != null) {
      this._footerPreset.saveButtonDisabled = true;
    }
    this._roomEvents.send(this.createUpdateComposer(t));
  }
  validateForm() {
    for (let e of this._formValidationSources ?? []) {
      let t = e.validationError;
      if (t != null) return t;
    }
    return this._editedElement.validate();
  }
  onGuildMemberships(e) {
    this._editedElement?.onGuildMemberships(e);
  }
  clearCache() {
    this.close();
    for (let e of this._configurationCache.values()) e.frame.dispose();
    this._configurationCache.clear();
  }
  hasUIOpen() {
    return (
      this._editing != null && this._editedElement != null && this._frame != null && this._frame.window.parent != null
    );
  }
  getCurrentWiredId() {
    return this._editing == null ? -1 : this._editing.id;
  }
  get activeStuffsDictionary() {
    return !this._dualFurniPicking || this._activeFurniPicks === 1 ? this._stuffs1 : this._stuffs2;
  }
  get activeStuffsArray() {
    return !this._dualFurniPicking || this._activeFurniPicks === 1 ? this.getStuffIds() : this.getStuffIds2();
  }
  isStuffSelectionMode() {
    return (
      this._editing != null &&
      (this._editing.inputSourcesConf.allowFurniSelection() || this._editedElement?.forceFurniSelection === true)
    );
  }
  resolveHolder() {
    return this.resolveHolderFor(this._editing);
  }
  resolveHolderFor(e) {
    return this._triggerConfs.acceptTriggerable(e)
      ? this._triggerConfs
      : this._userDefinedRoomEventsCtrlActionTypes.acceptTriggerable(e)
        ? this._userDefinedRoomEventsCtrlActionTypes
        : this._conditionTypes.acceptTriggerable(e)
          ? this._conditionTypes
          : this._addonTypes.acceptTriggerable(e)
            ? this._addonTypes
            : this._selectorTypes.acceptTriggerable(e)
              ? this._selectorTypes
              : this._variableTypes;
  }
  resolveVariableElement(e, t) {
    return !(t instanceof VariableDefinition) || e == null ? null : TypeCast.as({ value: e, guard: isVariableElement });
  }
  determineActiveWiredStyle() {
    if (this._editing == null || this._editedElement == null)
      return this._wiredStyles.get(VolterWiredStyle.NAME) ?? this._preferredWiredStyle;
    let e = this._roomEvents.sessionDataManager.getFloorItemData(this._editing.stuffTypeId);
    if (e != null) {
      let t = e.className;
      if (t === "wf_ltdproto_act_toggle_state")
        return this._wiredStyles.get(VolterYellowWiredStyle.NAME) ?? this._preferredWiredStyle;
      if (t === "wf_proto_trg_at_given_time")
        return this._wiredStyles.get(VolterBlueWiredStyle.NAME) ?? this._preferredWiredStyle;
      if (t === "wf_proto_cnd_trggrer_on_frn")
        return this._wiredStyles.get(VolterGreenWiredStyle.NAME) ?? this._preferredWiredStyle;
    }
    return this._preferredWiredStyle;
  }
  getCacheKey(e, t) {
    return `${e.getKey()}-${this._activeWiredStyle.name}-${e.getElementByCode(t.code).code}`;
  }
  static getInputSourceTopologySignature(e) {
    let t = e.inputSourcesConf;
    return `${e.advancedMode ? "1" : "0"}:${t.amountFurniSelections}:${t.amountUserSelections}:${t.isDualFurniPickingMode() ? "1" : "0"}`;
  }
  discardCachedConfiguration(e, t) {
    for (let a of t.formValidationSources ?? []) a.hideDetachedWindows();
    let r = this._roomEvents.windowManager.getDesktop(1);
    if (r != null && t.frame.window.parent === r) {
      r.removeChild(t.frame.window);
    }
    t.frame.dispose();
    this._configurationCache.delete(e);
  }
  loadFromCache(e, t) {
    let r = this.getCacheKey(e, t);
    let a = this._configurationCache.get(r);
    if (a == null) return false;
    let s = UserDefinedRoomEventsCtrl.getInputSourceTopologySignature(t);
    return a.inputSourceTopologySignature !== s
      ? (this.discardCachedConfiguration(r, a), false)
      : ((this._frame = a.frame),
        (this._headerPreset = a.headerPreset),
        (this._selectorOptionsPreset = a.selectorOptionsPreset),
        (this._furniPicksSectionPreset = a.furniPicksSectionPreset),
        (this._delayPreset = a.delayPreset),
        (this._advancedSettingsWrapperPreset = a.advancedSettingsWrapperPreset),
        (this._conditionQuantifierOptions = a.conditionQuantifierOptions),
        (this._inputSourceClaimOwners = a.inputSourceClaimOwners),
        (this._formValidationSources = a.formValidationSources),
        (this._inputSourceControls = a.inputSourceControls),
        (this._advancedInputSourceSections = a.advancedInputSourceSections),
        (this._inputSourceTopologySignature = s),
        (this._footerPreset = a.footerPreset),
        (this._initialWidth = a.initialWidth),
        this.inspectPickFurnisCaption("loadFromCache.afterAssign"),
        true);
  }
  storeInCache(e, t) {
    this._configurationCache.set(
      this.getCacheKey(e, t),
      new WiredConfigurationCache(
        this._frame,
        this._headerPreset,
        this._selectorOptionsPreset,
        this._furniPicksSectionPreset,
        this._delayPreset,
        this._advancedSettingsWrapperPreset,
        this._conditionQuantifierOptions,
        this._inputSourceClaimOwners,
        this._formValidationSources,
        this._inputSourceControls,
        this._advancedInputSourceSections,
        this._inputSourceTopologySignature,
        this._footerPreset,
        this._initialWidth,
      ),
    );
  }
  createWindow() {
    if (this._frame != null) return false;
    let e = this.resolveHolder();
    if (e == null || this._editing == null || this._editedElement == null) return false;
    this._inputSourceTopologySignature = UserDefinedRoomEventsCtrl.getInputSourceTopologySignature(this._editing);
    if (this.useCache && this.loadFromCache(e, this._editing)) {
      this.showFrame();
      return true;
    }
    let t = new WiredUIBuilder(
      this._presetManager,
      this.close.bind(this),
      e.getKey(),
      this._editedElement.code,
      this.isResizeEnabled,
    );
    this.createHeader(this._editing, e, this._editedElement, t);
    this.createInputs(this._editing, this._editedElement, t);
    this._inputSourceClaimOwners = t.inputSourceClaimOwners;
    this._formValidationSources = t.formValidationSources;
    this._inputSourceControls = [];
    this._advancedInputSourceSections = [];
    this.validateInputSourceClaims(this._editedElement);
    this.createSelectorOptions(this._editing, t);
    this.createFurniPicks(t);
    this.createDelaySection(this._editing, this._editedElement, t);
    this.createAdvancedSections(this._editing, this._editedElement, t);
    this.createFooter(t);
    t.build(this._editedElement.widthModifier, this._editedElement.allowScrolling);
    this._frame = t.frame;
    this._initialWidth = t.initialWidth;
    this._editedElement.onInit(this._roomEvents);
    this.showFrame();
    if (this.useCache) {
      this.storeInCache(e, this._editing);
    }
    return true;
  }
  showFrame() {
    let e = this._roomEvents.windowManager.getDesktop(1);
    if (e != null && this._frame != null) {
      e.addChild(this._frame.window);
    }
    this._frame?.window.center();
    this._frame?.window.activate();
  }
  hideFrame() {
    let e = this._roomEvents.windowManager.getDesktop(1);
    if (e != null && this._frame != null) {
      e.removeChild(this._frame.window);
    }
  }
  createHeader(e, t, r, a) {
    let s = HeaderPreset.BUTTON_MODE_NONE;
    if (r.hasStateSnapshot) {
      s = HeaderPreset.BUTTON_MODE_SNAPSHOT;
    }
    let o = this.resolveVariableElement(r, e);
    if (this._roomEvents.wiredMenu.isEnabled && o != null) {
      s = HeaderPreset.BUTTON_MODE_VARIABLE_MENU;
    }
    if (r instanceof WriteToLogs) {
      s = HeaderPreset.BUTTON_MODE_VIEW_LOGS;
    }
    if (r instanceof VariablesWebApiAddon) {
      s = HeaderPreset.BUTTON_MODE_API_DOCS;
    }
    this._headerPreset = this._presetManager.createHeaderPreset(
      this.getElementName(e.stuffTypeId),
      t,
      s,
      this.applySnapshot,
      this.viewVariableInMenu,
      this.viewLogs,
      this.openApiDocs,
      hasHeaderSourceTypeSelector(r) ? r.getHeaderSourceTypeSelectorParam(e) : null,
    );
    a.addElements(this._headerPreset);
  }
  createInputs(e, t, r) {
    if (t.inputMode !== DefaultElement.INPUTS_TYPE_UI_BUILDER) return;
    let a = new WiredUIElementCollector(this._presetManager);
    t.setRoomEvents(this._roomEvents);
    t.buildInputs(this._presetManager, this._activeWiredStyle, a);
    for (let s of a.collectedElements) r.addElements(s);
  }
  createSelectorOptions(e, t) {
    if (e instanceof SelectorDefinition) {
      this._selectorOptionsPreset = this._presetManager.createCheckboxGroup([
        new CheckboxOptionParam("${wiredfurni.params.selector_option.0}"),
        new CheckboxOptionParam("${wiredfurni.params.selector_option.1}"),
      ]);
      t.addElements(
        this._presetManager.createSection(
          "${wiredfurni.params.selector_options_selector}",
          this._selectorOptionsPreset,
        ),
      );
    }
  }
  createFurniPicks(e) {
    if (!this.isStuffSelectionMode() || this.hidePickFurniInstructions) return;
    let t = new TextParam(TextParam.MODE_MULTILINE, false, 0, false, TextFieldAutoSize.LEFT);
    t.textColor = this._activeWiredStyle.softTextColor;
    this._furniPicksSectionPreset = this._presetManager.createSection(
      "${" + UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY + "}",
      this._presetManager.createText("${wiredfurni.pickfurnis.desc}", t),
    );
    e.addElements(this._furniPicksSectionPreset);
    this.inspectPickFurnisCaption("createFurniPicks.afterCreate");
  }
  createDelaySection(e, t, r) {
    let a = TypeCast.as({ value: t, guard: isDelayableElement });
    if (!(!(e instanceof ActionDefinition) || a == null || !a.allowDelaying)) {
      this._delayPreset = this._presetManager.createActionDelaySection();
      r.addElements(this._delayPreset);
    }
  }
  getQuantifierKey(e) {
    let t =
      e.quantifierType === QuantifierType.QUANTIFIER_FURNI
        ? "furni"
        : e.quantifierType === QuantifierType.QUANTIFIER_USERS
          ? "users"
          : e.quantifierType === QuantifierType.QUANTIFIER_VARIABLES
            ? "variables"
            : "";
    t += e.isInvert ? ".neg." : ".";
    return "wiredfurni.params.quantifier." + t;
  }
  createAdvancedSections(e, t, r) {
    let a = e.inputSourcesConf;
    let s = a.amountFurniSelections > 0;
    let o = a.amountUserSelections > 0;
    let d = e instanceof ConditionDefinition ? e : null;
    let c = d != null && d.quantifierType !== QuantifierType.QUANTIFIER_NONE;
    if (!(e.advancedMode && (s || o || c))) return;
    let l = [];
    if (c) {
      let b = this.getQuantifierKey(d);
      this._conditionQuantifierOptions = this._presetManager.createRadioGroup([
        new RadioButtonParam(0, "${" + b + "0}"),
        new RadioButtonParam(1, "${" + b + "1}"),
      ]);
      l.push(
        this._presetManager.createSection(
          "${wiredfurni.params.quantifier_selection}",
          this._conditionQuantifierOptions,
        ),
      );
    }
    if (s || o) {
      this.createAdvancedInputSources(e, t);
    }
    for (let b of this._advancedInputSourceSections ?? []) l.push(b);
    if (l.length !== 0) {
      this._advancedSettingsWrapperPreset = this._presetManager.createAdvancedSettingsWrapperPreset(
        l,
        t.advancedAlwaysVisible(),
      );
      r.addElements(this._advancedSettingsWrapperPreset);
    }
  }
  createAdvancedInputSources(e, t) {
    let r = e.inputSourcesConf;
    let a = t.mergedSelections();
    let s = [];
    let o = [];
    for (let d of a) {
      s.push(d[0]);
      o.push(d[1]);
    }
    for (let d = 0; d < r.amountFurniSelections; d++) {
      if (s.includes(d)) continue;
      let c = this._presetManager.createInputSourceControlPreset(
        WiredInputSourcePicker.FURNI_SOURCE,
        d,
        r.isDualFurniPickingMode(),
      );
      let f = this._presetManager.createInputSourceSection("${" + t.furniSelectionTitle(d) + "}", c);
      this._inputSourceControls.push(c);
      this._advancedInputSourceSections.push(f);
    }
    for (let d = 0; d < r.amountUserSelections; d++) {
      if (o.includes(d)) continue;
      let c = this._presetManager.createInputSourceControlPreset(WiredInputSourcePicker.USER_SOURCE, d);
      let f = this._presetManager.createInputSourceSection("${" + t.userSelectionTitle(d) + "}", c);
      this._inputSourceControls.push(c);
      this._advancedInputSourceSections.push(f);
    }
    for (let d = 0; d < a.length; d++) {
      let c = "${" + t.mergedSelectionTitle(d) + "}";
      let f = this._presetManager.createInputSourceControlPreset(
        WiredInputSourcePicker.MERGED_SOURCE,
        d,
        r.isDualFurniPickingMode(),
      );
      this._inputSourceControls.push(f);
      let l = this.findInputSourceClaimOwner(WiredInputSourcePicker.MERGED_SOURCE, d);
      if (l != null) {
        l.attachInputSourceControl(c, f);
      } else {
        this._advancedInputSourceSections.push(
          this._presetManager.createInputSourceSection(c, f, t.mergedSourceOptions(d), t.hasCustomTypePicker(d)),
        );
      }
    }
  }
  findInputSourceClaimOwner(e, t) {
    for (let r of this._inputSourceClaimOwners ?? [])
      if (r.claimedBaseSourceType === e && r.claimedSourceId === t) return r;
    return null;
  }
  createFooter(e) {
    this._footerPreset = this._presetManager.createFooterPreset(this.save, () => this.close());
    e.addElements(this._footerPreset);
  }
  fixQuantifierNames() {
    if (this._conditionQuantifierOptions == null) return;
    let e = this._editing instanceof ConditionDefinition ? this._editing : null;
    if (e == null) return;
    let t = this.getQuantifierKey(e);
    this._conditionQuantifierOptions.get(0).text = "${" + t + "0}";
    this._conditionQuantifierOptions.get(1).text = "${" + t + "1}";
  }
  _rdce9acb0854ff8() {
    if (this._editing != null) {
      this._headerPreset?.updateName(this.getElementName(this._editing.stuffTypeId));
    }
  }
  onEditStartUpdateCommonUI() {
    if (this._editing == null || this._editedElement == null || this._frame == null) return;
    this._rdce9acb0854ff8();
    if (this._selectorOptionsPreset != null && this._editing instanceof SelectorDefinition) {
      this._selectorOptionsPreset.get(0).selected = this._editing.isFilter;
      this._selectorOptionsPreset.get(1).selected = this._editing.isInvert;
    }
    let e = this.resolveVariableElement(this._editedElement, this._editing);
    if (e != null && this._roomEvents.wiredMenu.isEnabled && this._headerPreset != null) {
      this._headerPreset.buttonVisible = e.initialVariableName.length > 0;
    }
    if (hasHeaderSourceTypeSelector(this._editedElement) && this._headerPreset?.headerSourceTypeSelector != null) {
      this._headerPreset.headerSourceTypeSelector.select(this._editedElement.headerSourceType);
    }
    this.inspectPickFurnisCaption("onEditStartUpdateCommonUI.beforeStuffsChanged");
    this.onStuffsChanged();
    if (this._delayPreset != null && this._editing instanceof ActionDefinition) {
      this._delayPreset.encodedDelay = this._editing.delayInPulses;
    }
    if (
      this._editing instanceof ConditionDefinition &&
      this._editing.quantifierType !== QuantifierType.QUANTIFIER_NONE &&
      this._conditionQuantifierOptions != null
    ) {
      this._conditionQuantifierOptions.selected = this._editing.quantifierCode;
      this.fixQuantifierNames();
    }
    for (let t of this._inputSourceControls ?? []) t.refresh(this._editing, this._editedElement);
    for (let t of this._advancedInputSourceSections ?? [])
      if (t.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE) {
        t.syncSourceType(this._editedElement.mergedSourceOptions(t.id), this._editedElement.getMergedType(t.id));
      }
    for (let t of this._inputSourceClaimOwners ?? []) {
      t.syncClaimedSourceType(this._editedElement.getMergedType(t.claimedSourceId));
      t.refreshClaimedSourceVisibility();
    }
    if (this._advancedSettingsWrapperPreset != null) {
      this._advancedSettingsWrapperPreset.expanded =
        this._editing.advancedMode && (this.isUsingAdvancedSettings || this._editedElement.advancedAlwaysVisible());
    }
    if (this._footerPreset != null) {
      this._footerPreset.saveButtonDisabled = !this._roomEvents.wiredMenu.hasWritePermission;
    }
    this._frame.refreshForNewTriggerable();
  }
  hideFurniHighlights() {
    this._roomObjectHighLighter.hideAll(this._stuffs1, true, 1);
    this._roomObjectHighLighter.hideAll(this._stuffs2, true, 2);
  }
  synchronizeTriggerable(e) {
    let t = e.wiredContext.roomVariablesList;
    return t == null || !t.needsSynchronize
      ? false
      : (this._variablesCallback != null &&
          this._roomEvents.variablesSynchronizer.removeListener(this._variablesCallback),
        (this._variablesCallback = (r) => {
          this._variablesCallback = null;
          e.wiredContext.roomVariablesList?.synchronize(r);
          this.prepareForUpdate(e);
        }),
        this._roomEvents.variablesSynchronizer.getAllVariables(this._variablesCallback, true, t.hash),
        true);
  }
  savePosition() {
    if (this._frame != null) {
      this._savedPositionX = this._frame.window.x;
      this._savedPositionY = this._frame.window.y;
    }
  }
  restorePositionAndActivate() {
    if (this._frame != null) {
      if (this._savedPositionX === Number.MIN_SAFE_INTEGER) {
        this._frame.window.center();
      } else {
        this._frame.window.x = this._savedPositionX;
        this._frame.window.y = this._savedPositionY;
      }
      this._frame.window.activate();
    }
  }
  save = __name(() => {
    if (this._editing == null || this._frame == null) return;
    if (this._editing instanceof SelectorDefinition && this.isSelectorInvert() && !this.isSelectorFilter()) {
      this._roomEvents.windowManager.confirm(
        "${wiredfurni.danger.1.change.confirm.title}",
        "${wiredfurni.danger.1.change.confirm.body}",
        0,
        this.confirmCallback,
      );
      return;
    }
    if (!this.isOwner(this._editing.id) && !this._changeConfirmed) {
      this._roomEvents.windowManager.confirm(
        "${wiredfurni.nonowner.change.confirm.title}",
        "${wiredfurni.nonowner.change.confirm.body}",
        0,
        this.confirmCallback,
      );
      return;
    }
    let e = this._editedElement?.requireConfirmation;
    if (e != null) {
      this._roomEvents.windowManager.confirm(e.title, e.body, 0, this.confirmCallback);
      return;
    }
    this.update();
  }, "save");
  isSelectorFilter() {
    return this._selectorOptionsPreset != null && this._selectorOptionsPreset.get(0).selected;
  }
  isSelectorInvert() {
    return this._selectorOptionsPreset != null && this._selectorOptionsPreset.get(1).selected;
  }
  isEditing() {
    return this._editedElement != null && this._editing != null && this._frame != null;
  }
  confirmCallback = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      this._changeConfirmed = true;
      if (this.isEditing()) {
        this.update();
      }
    }
  }, "confirmCallback");
  storeFormInEdited() {
    if (!(this._editing == null || this._editedElement == null)) {
      this._editing.intParams = this.resolveIntParams();
      this._editing.variableIds = this.resolveVariableIds();
      this._editing.stringParam = this.resolveStringParam();
      this._editing.stuffIds = this.getStuffIds();
      this._editing.stuffIds2 = this.getStuffIds2();
    }
  }
  createUpdateComposer(e) {
    let t = this.getStuffIds();
    let r = this.getStuffIds2();
    return this._editing instanceof TriggerDefinition
      ? new UpdateTriggerMessageComposer(
          e,
          this.resolveIntParams(),
          this.resolveVariableIds(),
          this.resolveStringParam(),
          t,
          r,
          this.resolveFurniSources(),
          this.resolveUserSources(),
        )
      : this._editing instanceof ActionDefinition
        ? new UpdateActionMessageComposer(
            e,
            this.resolveIntParams(),
            this.resolveVariableIds(),
            this.resolveStringParam(),
            t,
            r,
            this.getActionDelay(),
            this.resolveFurniSources(),
            this.resolveUserSources(),
          )
        : this._editing instanceof ConditionDefinition
          ? new UpdateConditionMessageComposer(
              e,
              this.resolveIntParams(),
              this.resolveVariableIds(),
              this.resolveStringParam(),
              t,
              r,
              this.resolveQuantifier(),
              this.resolveFurniSources(),
              this.resolveUserSources(),
            )
          : this._editing instanceof AddonDefinition
            ? new UpdateAddonMessageComposer(
                e,
                this.resolveIntParams(),
                this.resolveVariableIds(),
                this.resolveStringParam(),
                t,
                r,
                this.resolveFurniSources(),
                this.resolveUserSources(),
              )
            : this._editing instanceof SelectorDefinition
              ? new UpdateSelectorMessageComposer(
                  e,
                  this.resolveIntParams(),
                  this.resolveVariableIds(),
                  this.resolveStringParam(),
                  t,
                  r,
                  this.resolveFilterField(),
                  this.resolveInverseField(),
                  this.resolveFurniSources(),
                  this.resolveUserSources(),
                )
              : new UpdateVariableMessageComposer(
                  e,
                  this.resolveIntParams(),
                  this.resolveVariableIds(),
                  this.resolveStringParam(),
                  t,
                  r,
                  this.resolveFurniSources(),
                  this.resolveUserSources(),
                );
  }
  getActionDelay() {
    return this._delayPreset?.encodedDelay ?? 0;
  }
  applySnapshot = __name(() => {
    if (this._editing != null) {
      this._roomEvents.send(new ApplySnapshotMessageComposer(this._editing.id));
    }
  }, "applySnapshot");
  viewVariableInMenu = __name(() => {
    let e = this.resolveVariableElement(this._editedElement, this._editing);
    if (!(e == null || e.initialVariableName.length === 0)) {
      this._roomEvents.context.createLinkEvent(`wiredmenu/open/variable_overview/${e.initialVariableName}`);
    }
  }, "viewVariableInMenu");
  viewLogs = __name(() => {
    this._roomEvents.context.createLinkEvent("wiredmenu/logs");
  }, "viewLogs");
  openApiDocs = __name(() => {
    HabboWebTools.openWebPageAndMinimizeClient(this._roomEvents.getProperty("wired.api.docs.link"));
  }, "openApiDocs");
  showWiredToast(e) {
    this._roomEvents.notifications.addItem(e, NotificationType.WIRED, null, null, {
      [NotificationExtraDataKey.TIME_DISPLAY]: 2500,
    });
  }
  resolveIntParams() {
    return this._editedElement?.readIntParamsFromForm() ?? [];
  }
  resolveVariableIds() {
    return (this._editedElement?.readVariableIdsFromForm() ?? []).map((e) => `${e}`);
  }
  resolveStringParam() {
    return this._editedElement?.readStringParamFromForm() ?? "";
  }
  resolveFurniSources() {
    return this._editing?.furniSourceTypes ?? [];
  }
  resolveUserSources() {
    return this._editing?.userSourceTypes ?? [];
  }
  resolveQuantifier() {
    return this._conditionQuantifierOptions?.selected ?? 0;
  }
  resolveFilterField() {
    return this.isSelectorFilter();
  }
  resolveInverseField() {
    return this.isSelectorInvert();
  }
  onStuffsChanged() {
    if (!(this._editing == null || this._frame == null)) {
      this.inspectPickFurnisCaption("onStuffsChanged.beforeRegisterParameter");
      this._roomEvents.localization.registerParameter(
        UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY,
        "count",
        `${this.getStuffIds().length}`,
      );
      this._roomEvents.localization.registerParameter(
        UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY,
        "limit",
        `${this._editing.furniLimit}`,
      );
      this.inspectPickFurnisCaption("onStuffsChanged.afterRegisterParameter");
      if (this._editedElement != null)
        for (let e of this._inputSourceControls ?? []) e.refresh(this._editing, this._editedElement);
      for (let e of this._inputSourceClaimOwners ?? []) e.refreshClaimedSourceVisibility();
      this._frame.updateButtonDisabledStates();
    }
  }
  getElementName(e) {
    let t = this._roomEvents.sessionDataManager.getFloorItemData(e);
    return t == null ? `NAME: ${e}` : t.localizedName;
  }
  isOwner(e) {
    let r = this._roomEvents.roomEngine
      .getRoomObject(this._roomEvents.roomId, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
      ?.getModel();
    return (
      r != null && r.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) === this._roomEvents.sessionDataManager.userId
    );
  }
  get isResizeEnabled() {
    return false;
  }
  get useCache() {
    return true;
  }
  inspectPickFurnisCaption(e) {
    let t = this._roomEvents.localization.getLocalizationRaw(UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY);
    let r = t?._parameters;
    let a = t?._listeners;
    let s =
      r instanceof globalThis.Map
        ? Object.fromEntries(
            Array.from(r.entries()).map(([o, d]) => [o, { id: d?.id ?? null, value: d?.value ?? null }]),
          )
        : null;
  }
};
