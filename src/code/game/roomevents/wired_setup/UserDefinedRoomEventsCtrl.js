var UserDefinedRoomEventsCtrl = class UserDefinedRoomEventsCtrl {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    this._roomObjectHighLighter = new RoomObjectHighLighter(roomEvents);
    this._presetManager = new PresetManager(roomEvents);
    this._wiredStyles.set(VolterWiredStyle.NAME, new VolterWiredStyle(roomEvents));
    this._wiredStyles.set(IlluminaWiredStyle.NAME, new IlluminaWiredStyle(roomEvents));
    this._wiredStyles.set(VolterYellowWiredStyle.NAME, new VolterYellowWiredStyle(roomEvents));
    this._wiredStyles.set(VolterBlueWiredStyle.NAME, new VolterBlueWiredStyle(roomEvents));
    this._wiredStyles.set(VolterGreenWiredStyle.NAME, new VolterGreenWiredStyle(roomEvents));
    this._wiredStyles.set(UbuntuWiredStyle.NAME, new UbuntuWiredStyle(roomEvents));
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
    let activeStuffsDictionary = this.activeStuffsDictionary;
    if (activeStuffsDictionary.has(e)) {
      activeStuffsDictionary.delete(e);
      this._roomObjectHighLighter.hide(e, this._dualFurniPicking, this._activeFurniPicks);
    } else {
      if (this.activeStuffsArray.length < this._editing.furniLimit) {
        activeStuffsDictionary.set(e, true);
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
    let clipboardWiredEntry = new ClipboardWiredEntry(
      this.resolveIntParams(),
      this.resolveStringParam(),
      this.resolveVariableIds(),
      this.getStuffIds(),
      this.getStuffIds2(),
      this.resolveFurniSources(),
      this.resolveUserSources(),
    );
    if (this._editing instanceof ActionDefinition) {
      clipboardWiredEntry.delayInPulses = this.getActionDelay();
    }
    if (this._editing instanceof ConditionDefinition) {
      clipboardWiredEntry.quantifierCode = this.resolveQuantifier();
    }
    if (this._editing instanceof SelectorDefinition) {
      clipboardWiredEntry.isFilter = this.isSelectorFilter();
      clipboardWiredEntry.isInvert = this.isSelectorInvert();
    }
    this._clipboard.set(r, clipboardWiredEntry);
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
  set activeFurniPicks(activeFurniPicks) {
    this._activeFurniPicks = activeFurniPicks;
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
    let inputSourceClaimOwner = this.findInputSourceClaimOwner(WiredInputSourcePicker.MERGED_SOURCE, e);
    if (inputSourceClaimOwner != null) {
      inputSourceClaimOwner.syncClaimedSourceType(this._editedElement.getMergedType(e));
      inputSourceClaimOwner.refreshClaimedSourceVisibility();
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
  validateInputSourceClaims(defaultElement) {
    let t = new Set();
    let length = defaultElement.mergedSelections().length;
    for (let a of this._inputSourceClaimOwners ?? []) {
      let s = `${a.claimedBaseSourceType}:${a.claimedSourceId}`;
      if (t.has(s)) throw new Error(`Duplicate wired input source claim for ${s}`);
      t.add(s);
      if (
        a.claimedBaseSourceType === WiredInputSourcePicker.MERGED_SOURCE &&
        (a.claimedSourceId < 0 || a.claimedSourceId >= length)
      )
        throw new Error(
          `Wired input source claim has invalid merged source id ${a.claimedSourceId} (configured merged source count: ${length})`,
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
  prepareForUpdate(editing) {
    if (editing != null) {
      if (this._frame != null && this._editedElement != null && this._frame.isCopyingIntoMode) {
        if (this.resolveHolderFor(editing).getElementByCode(editing.code) === this._editedElement) {
          this.update(UserDefinedRoomEventsCtrl.UPDATE_MODE_SAVE_INTO_OTHER, editing.id);
        } else {
          this.showWiredToast("${notification.wired.pasted_into_fail}");
        }
        return;
      }
      if (!this.synchronizeTriggerable(editing)) {
        if (this._frame != null) {
          this.close();
        }
        this._editing = editing;
        this._dualFurniPicking = editing.inputSourcesConf.isDualFurniPickingMode();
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
  update(updateMode = UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL, t = -1) {
    if (this._editing == null || this._editedElement == null) return;
    let r = this.validateForm();
    if (r != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", r, 0, null);
      return;
    }
    this._updateMode = updateMode;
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
      let validationError = e.validationError;
      if (validationError != null) return validationError;
    }
    return this._editedElement.validate();
  }
  onGuildMemberships(guildMembershipsMessageEvent) {
    this._editedElement?.onGuildMemberships(guildMembershipsMessageEvent);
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
  resolveHolderFor(triggerable) {
    return this._triggerConfs.acceptTriggerable(triggerable)
      ? this._triggerConfs
      : this._userDefinedRoomEventsCtrlActionTypes.acceptTriggerable(triggerable)
        ? this._userDefinedRoomEventsCtrlActionTypes
        : this._conditionTypes.acceptTriggerable(triggerable)
          ? this._conditionTypes
          : this._addonTypes.acceptTriggerable(triggerable)
            ? this._addonTypes
            : this._selectorTypes.acceptTriggerable(triggerable)
              ? this._selectorTypes
              : this._variableTypes;
  }
  resolveVariableElement(e, t) {
    return !(t instanceof VariableDefinition) || e == null ? null : TypeCast.as({ value: e, guard: isVariableElement });
  }
  determineActiveWiredStyle() {
    if (this._editing == null || this._editedElement == null)
      return this._wiredStyles.get(VolterWiredStyle.NAME) ?? this._preferredWiredStyle;
    let floorItemData = this._roomEvents.sessionDataManager.getFloorItemData(this._editing.stuffTypeId);
    if (floorItemData != null) {
      let className = floorItemData.className;
      if (className === "wf_ltdproto_act_toggle_state")
        return this._wiredStyles.get(VolterYellowWiredStyle.NAME) ?? this._preferredWiredStyle;
      if (className === "wf_proto_trg_at_given_time")
        return this._wiredStyles.get(VolterBlueWiredStyle.NAME) ?? this._preferredWiredStyle;
      if (className === "wf_proto_cnd_trggrer_on_frn")
        return this._wiredStyles.get(VolterGreenWiredStyle.NAME) ?? this._preferredWiredStyle;
    }
    return this._preferredWiredStyle;
  }
  getCacheKey(e, triggerable) {
    return `${e.getKey()}-${this._activeWiredStyle.name}-${e.getElementByCode(triggerable.code).code}`;
  }
  static getInputSourceTopologySignature(triggerable) {
    let inputSourcesConf = triggerable.inputSourcesConf;
    return `${triggerable.advancedMode ? "1" : "0"}:${inputSourcesConf.amountFurniSelections}:${inputSourcesConf.amountUserSelections}:${inputSourcesConf.isDualFurniPickingMode() ? "1" : "0"}`;
  }
  discardCachedConfiguration(e, wiredConfigurationCache) {
    for (let a of wiredConfigurationCache.formValidationSources ?? []) a.hideDetachedWindows();
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    if (desktop != null && wiredConfigurationCache.frame.window.parent === desktop) {
      desktop.removeChild(wiredConfigurationCache.frame.window);
    }
    wiredConfigurationCache.frame.dispose();
    this._configurationCache.delete(e);
  }
  loadFromCache(e, triggerable) {
    let cacheKey = this.getCacheKey(e, triggerable);
    let a = this._configurationCache.get(cacheKey);
    if (a == null) return false;
    let inputSourceTopologySignature = UserDefinedRoomEventsCtrl.getInputSourceTopologySignature(triggerable);
    return a.inputSourceTopologySignature !== inputSourceTopologySignature
      ? (this.discardCachedConfiguration(cacheKey, a), false)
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
        (this._inputSourceTopologySignature = inputSourceTopologySignature),
        (this._footerPreset = a.footerPreset),
        (this._initialWidth = a.initialWidth),
        this.inspectPickFurnisCaption("loadFromCache.afterAssign"),
        true);
  }
  storeInCache(e, triggerable) {
    this._configurationCache.set(
      this.getCacheKey(e, triggerable),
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
    let wiredUIBuilder = new WiredUIBuilder(
      this._presetManager,
      this.close.bind(this),
      e.getKey(),
      this._editedElement.code,
      this.isResizeEnabled,
    );
    this.createHeader(this._editing, e, this._editedElement, wiredUIBuilder);
    this.createInputs(this._editing, this._editedElement, wiredUIBuilder);
    this._inputSourceClaimOwners = wiredUIBuilder.inputSourceClaimOwners;
    this._formValidationSources = wiredUIBuilder.formValidationSources;
    this._inputSourceControls = [];
    this._advancedInputSourceSections = [];
    this.validateInputSourceClaims(this._editedElement);
    this.createSelectorOptions(this._editing, wiredUIBuilder);
    this.createFurniPicks(wiredUIBuilder);
    this.createDelaySection(this._editing, this._editedElement, wiredUIBuilder);
    this.createAdvancedSections(this._editing, this._editedElement, wiredUIBuilder);
    this.createFooter(wiredUIBuilder);
    wiredUIBuilder.build(this._editedElement.widthModifier, this._editedElement.allowScrolling);
    this._frame = wiredUIBuilder.frame;
    this._initialWidth = wiredUIBuilder.initialWidth;
    this._editedElement.onInit(this._roomEvents);
    this.showFrame();
    if (this.useCache) {
      this.storeInCache(e, this._editing);
    }
    return true;
  }
  showFrame() {
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    if (desktop != null && this._frame != null) {
      desktop.addChild(this._frame.window);
    }
    this._frame?.window.center();
    this._frame?.window.activate();
  }
  hideFrame() {
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    if (desktop != null && this._frame != null) {
      desktop.removeChild(this._frame.window);
    }
  }
  createHeader(triggerable, t, defaultElement, wiredUIBuilder) {
    let s = HeaderPreset.BUTTON_MODE_NONE;
    if (defaultElement.hasStateSnapshot) {
      s = HeaderPreset.BUTTON_MODE_SNAPSHOT;
    }
    let o = this.resolveVariableElement(defaultElement, triggerable);
    if (this._roomEvents.wiredMenu.isEnabled && o != null) {
      s = HeaderPreset.BUTTON_MODE_VARIABLE_MENU;
    }
    if (defaultElement instanceof WriteToLogs) {
      s = HeaderPreset.BUTTON_MODE_VIEW_LOGS;
    }
    if (defaultElement instanceof VariablesWebApiAddon) {
      s = HeaderPreset.BUTTON_MODE_API_DOCS;
    }
    this._headerPreset = this._presetManager.createHeaderPreset(
      this.getElementName(triggerable.stuffTypeId),
      t,
      s,
      this.applySnapshot,
      this.viewVariableInMenu,
      this.viewLogs,
      this.openApiDocs,
      hasHeaderSourceTypeSelector(defaultElement) ? defaultElement.getHeaderSourceTypeSelectorParam(triggerable) : null,
    );
    wiredUIBuilder.addElements(this._headerPreset);
  }
  createInputs(e, t, r) {
    if (t.inputMode !== DefaultElement.INPUTS_TYPE_UI_BUILDER) return;
    let wiredUIElementCollector = new WiredUIElementCollector(this._presetManager);
    t.setRoomEvents(this._roomEvents);
    t.buildInputs(this._presetManager, this._activeWiredStyle, wiredUIElementCollector);
    for (let s of wiredUIElementCollector.collectedElements) r.addElements(s);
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
    let textParam = new TextParam(TextParam.MODE_MULTILINE, false, 0, false, TextFieldAutoSize.LEFT);
    textParam.textColor = this._activeWiredStyle.softTextColor;
    this._furniPicksSectionPreset = this._presetManager.createSection(
      "${" + UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY + "}",
      this._presetManager.createText("${wiredfurni.pickfurnis.desc}", textParam),
    );
    e.addElements(this._furniPicksSectionPreset);
    this.inspectPickFurnisCaption("createFurniPicks.afterCreate");
  }
  createDelaySection(e, value, r) {
    let a = TypeCast.as({ value, guard: isDelayableElement });
    if (!(!(e instanceof ActionDefinition) || a == null || !a.allowDelaying)) {
      this._delayPreset = this._presetManager.createActionDelaySection();
      r.addElements(this._delayPreset);
    }
  }
  getQuantifierKey(conditionDefinition) {
    let t =
      conditionDefinition.quantifierType === QuantifierType.QUANTIFIER_FURNI
        ? "furni"
        : conditionDefinition.quantifierType === QuantifierType.QUANTIFIER_USERS
          ? "users"
          : conditionDefinition.quantifierType === QuantifierType.QUANTIFIER_VARIABLES
            ? "variables"
            : "";
    t += conditionDefinition.isInvert ? ".neg." : ".";
    return "wiredfurni.params.quantifier." + t;
  }
  createAdvancedSections(e, t, r) {
    let inputSourcesConf = e.inputSourcesConf;
    let s = inputSourcesConf.amountFurniSelections > 0;
    let o = inputSourcesConf.amountUserSelections > 0;
    let d = e instanceof ConditionDefinition ? e : null;
    let c = d != null && d.quantifierType !== QuantifierType.QUANTIFIER_NONE;
    if (!(e.advancedMode && (s || o || c))) return;
    let l = [];
    if (c) {
      let quantifierKey = this.getQuantifierKey(d);
      this._conditionQuantifierOptions = this._presetManager.createRadioGroup([
        new RadioButtonParam(0, "${" + quantifierKey + "0}"),
        new RadioButtonParam(1, "${" + quantifierKey + "1}"),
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
  createAdvancedInputSources(triggerable, defaultElement) {
    let inputSourcesConf = triggerable.inputSourcesConf;
    let a = defaultElement.mergedSelections();
    let s = [];
    let o = [];
    for (let d of a) {
      s.push(d[0]);
      o.push(d[1]);
    }
    for (let i = 0; i < inputSourcesConf.amountFurniSelections; i++) {
      if (s.includes(i)) continue;
      let inputSourceControlPreset = this._presetManager.createInputSourceControlPreset(
        WiredInputSourcePicker.FURNI_SOURCE,
        i,
        inputSourcesConf.isDualFurniPickingMode(),
      );
      let inputSourceSection = this._presetManager.createInputSourceSection(
        "${" + defaultElement.furniSelectionTitle(i) + "}",
        inputSourceControlPreset,
      );
      this._inputSourceControls.push(inputSourceControlPreset);
      this._advancedInputSourceSections.push(inputSourceSection);
    }
    for (let i = 0; i < inputSourcesConf.amountUserSelections; i++) {
      if (o.includes(i)) continue;
      let inputSourceControlPreset = this._presetManager.createInputSourceControlPreset(
        WiredInputSourcePicker.USER_SOURCE,
        i,
      );
      let inputSourceSection = this._presetManager.createInputSourceSection(
        "${" + defaultElement.userSelectionTitle(i) + "}",
        inputSourceControlPreset,
      );
      this._inputSourceControls.push(inputSourceControlPreset);
      this._advancedInputSourceSections.push(inputSourceSection);
    }
    for (let i = 0; i < a.length; i++) {
      let c = "${" + defaultElement.mergedSelectionTitle(i) + "}";
      let inputSourceControlPreset = this._presetManager.createInputSourceControlPreset(
        WiredInputSourcePicker.MERGED_SOURCE,
        i,
        inputSourcesConf.isDualFurniPickingMode(),
      );
      this._inputSourceControls.push(inputSourceControlPreset);
      let inputSourceClaimOwner = this.findInputSourceClaimOwner(WiredInputSourcePicker.MERGED_SOURCE, i);
      if (inputSourceClaimOwner != null) {
        inputSourceClaimOwner.attachInputSourceControl(c, inputSourceControlPreset);
      } else {
        this._advancedInputSourceSections.push(
          this._presetManager.createInputSourceSection(
            c,
            inputSourceControlPreset,
            defaultElement.mergedSourceOptions(i),
            defaultElement.hasCustomTypePicker(i),
          ),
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
    let quantifierKey = this.getQuantifierKey(e);
    this._conditionQuantifierOptions.get(0).text = "${" + quantifierKey + "0}";
    this._conditionQuantifierOptions.get(1).text = "${" + quantifierKey + "1}";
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
  synchronizeTriggerable(triggerable) {
    let roomVariablesList = triggerable.wiredContext.roomVariablesList;
    return roomVariablesList == null || !roomVariablesList.needsSynchronize
      ? false
      : (this._variablesCallback != null &&
          this._roomEvents.variablesSynchronizer.removeListener(this._variablesCallback),
        (this._variablesCallback = (r) => {
          this._variablesCallback = null;
          triggerable.wiredContext.roomVariablesList?.synchronize(r);
          this.prepareForUpdate(triggerable);
        }),
        this._roomEvents.variablesSynchronizer.getAllVariables(this._variablesCallback, true, roomVariablesList.hash),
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
    let requireConfirmation = this._editedElement?.requireConfirmation;
    if (requireConfirmation != null) {
      this._roomEvents.windowManager.confirm(
        requireConfirmation.title,
        requireConfirmation.body,
        0,
        this.confirmCallback,
      );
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
    let stuffIds = this.getStuffIds();
    let stuffIds2 = this.getStuffIds2();
    return this._editing instanceof TriggerDefinition
      ? new UpdateTriggerMessageComposer(
          e,
          this.resolveIntParams(),
          this.resolveVariableIds(),
          this.resolveStringParam(),
          stuffIds,
          stuffIds2,
          this.resolveFurniSources(),
          this.resolveUserSources(),
        )
      : this._editing instanceof ActionDefinition
        ? new UpdateActionMessageComposer(
            e,
            this.resolveIntParams(),
            this.resolveVariableIds(),
            this.resolveStringParam(),
            stuffIds,
            stuffIds2,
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
              stuffIds,
              stuffIds2,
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
                stuffIds,
                stuffIds2,
                this.resolveFurniSources(),
                this.resolveUserSources(),
              )
            : this._editing instanceof SelectorDefinition
              ? new UpdateSelectorMessageComposer(
                  e,
                  this.resolveIntParams(),
                  this.resolveVariableIds(),
                  this.resolveStringParam(),
                  stuffIds,
                  stuffIds2,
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
                  stuffIds,
                  stuffIds2,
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
    let floorItemData = this._roomEvents.sessionDataManager.getFloorItemData(e);
    return floorItemData == null ? `NAME: ${e}` : floorItemData.localizedName;
  }
  isOwner(e) {
    let model = this._roomEvents.roomEngine
      .getRoomObject(this._roomEvents.roomId, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
      ?.getModel();
    return (
      model != null &&
      model.getNumber(RoomObjectVariableEnum.FURNITURE_OWNER_ID) === this._roomEvents.sessionDataManager.userId
    );
  }
  get isResizeEnabled() {
    return false;
  }
  get useCache() {
    return true;
  }
  inspectPickFurnisCaption(e) {
    let localizationRaw = this._roomEvents.localization.getLocalizationRaw(
      UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY,
    );
    let parameters = localizationRaw?._parameters;
    let listeners = localizationRaw?._listeners;
    let s =
      parameters instanceof globalThis.Map
        ? Object.fromEntries(
            Array.from(parameters.entries()).map(([o, d]) => [o, { id: d?.id ?? null, value: d?.value ?? null }]),
          )
        : null;
  }
};
