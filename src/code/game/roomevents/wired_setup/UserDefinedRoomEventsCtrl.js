var UserDefinedRoomEventsCtrl = class UserDefinedRoomEventsCtrl {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    this._roomObjectHighLighter = new RoomObjectHighLighter(roomEvents);
    this._presetManager = new PresetManager(roomEvents);
    this._wiredStyles.set(VolterWiredStyle.NAME, new VolterWiredStyle(roomEvents));
    for (let styleKey of [...IlluminaWiredStyle.KEY_NAMES, IlluminaWiredStyle.NAME_HOLIDAYS])
      this._wiredStyles.set(styleKey, new IlluminaWiredStyle(roomEvents, styleKey));
    this._wiredStyles.set(VolterYellowWiredStyle.NAME, new VolterYellowWiredStyle(roomEvents));
    this._wiredStyles.set(VolterBlueWiredStyle.NAME, new VolterBlueWiredStyle(roomEvents));
    this._wiredStyles.set(VolterGreenWiredStyle.NAME, new VolterGreenWiredStyle(roomEvents));
    this._wiredStyles.set(UbuntuWiredStyle.NAME, new UbuntuWiredStyle(roomEvents));
    this._activeWiredStyle = this._wiredStyles.get(VolterWiredStyle.NAME);
  }
  static {
    __name(this, "UserDefinedRoomEventsCtrl");
  }
  static get isHolidaySeason() {
    let date = new Date();
    return date.getUTCMonth() === 11 || (date.getUTCMonth() === 0 && date.getUTCDate() <= 6);
  }
  static get STYLE_DEFAULT() {
    return this.isHolidaySeason ? IlluminaWiredStyle.NAME_HOLIDAYS : IlluminaWiredStyle.NAME_MIDNIGHT;
  }
  static get STYLE_KEYS() {
    return ["", ...IlluminaWiredStyle.KEY_NAMES];
  }
  static sanitizeStyleKey(styleKey) {
    return IlluminaWiredStyle.KEY_NAMES.includes(styleKey) ? styleKey : "";
  }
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
  _preferredWiredStyle = null;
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
  stuffAdded(stuffId) {
    if (this.activeStuffsDictionary.has(stuffId)) {
      this._roomObjectHighLighter.show(stuffId, this._dualFurniPicking, this._activeFurniPicks);
    }
  }
  stuffSelected(stuffId) {
    if (
      this._frame == null ||
      this._editing == null ||
      this._frame.isCopyingIntoMode ||
      !this.isStuffSelectionMode() ||
      (!this._editing.allowWallFurni && stuffId < 0)
    )
      return;
    let activeStuffsDictionary = this.activeStuffsDictionary;
    if (activeStuffsDictionary.has(stuffId)) {
      activeStuffsDictionary.delete(stuffId);
      this._roomObjectHighLighter.hide(stuffId, this._dualFurniPicking, this._activeFurniPicks);
    } else {
      if (this.activeStuffsArray.length < this._editing.furniLimit) {
        activeStuffsDictionary.set(stuffId, true);
        this._roomObjectHighLighter.show(stuffId, this._dualFurniPicking, this._activeFurniPicks);
      }
    }
    this.onStuffsChanged();
  }
  stuffRemoved(stuffId) {
    if (this._frame == null || this._editing == null) return;
    if (this._editing.id === stuffId) {
      this.close();
      return;
    }
    let removed = false;
    if (this._stuffs1.delete(stuffId)) {
      removed = true;
    }
    if (this._stuffs2.delete(stuffId)) {
      removed = true;
    }
    if (removed) {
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
    let holder = this.resolveHolder();
    if (holder == null) return;
    let validationError = this.validateForm();
    if (validationError != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", validationError, 0, null);
      return;
    }
    let clipboardKey = `${holder.getKey()}-${this._editedElement.code}`;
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
    this._clipboard.set(clipboardKey, clipboardWiredEntry);
    this._frame?.updateButtonDisabledStates();
    this.showWiredToast("${notification.wired.copied}");
  }
  pasteFromClipboard() {
    if (this._editing == null || this._editedElement == null) return;
    let clipboardKey = `${this.resolveHolder().getKey()}-${this._editedElement.code}`;
    let clipboardEntry = this._clipboard.get(clipboardKey);
    if (clipboardEntry != null) {
      this.savePosition();
      this._editing.intParams = clipboardEntry.intParams.slice();
      this._editing.stringParam = clipboardEntry.stringParam;
      this._editing.variableIds = clipboardEntry.variableIds.slice();
      this._editing.stuffIds = clipboardEntry.stuffIds.slice();
      this._editing.stuffIds2 = clipboardEntry.stuffIds2.slice();
      this._editing.furniSourceTypes = clipboardEntry.furniSourceTypes.slice();
      this._editing.userSourceTypes = clipboardEntry.userSourceTypes.slice();
      if (this._editing instanceof ActionDefinition) {
        this._editing.delayInPulses = clipboardEntry.delayInPulses;
      }
      if (this._editing instanceof ConditionDefinition) {
        this._editing.quantifierCode = clipboardEntry.quantifierCode;
      }
      if (this._editing instanceof SelectorDefinition) {
        this._editing.isFilter = clipboardEntry.isFilter;
        this._editing.isInvert = clipboardEntry.isInvert;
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
    for (let inputSourceControl of this._inputSourceControls ?? []) inputSourceControl.activeFurniPicksChanged();
  }
  resizeFrame() {
    if (this._frame != null && this._editedElement != null) {
      this._frame.resizeToWidth(this._editedElement.widthModifier * this._initialWidth);
    }
  }
  setMergedSourceType(sourceId, mergedType) {
    sourceId |= 0;
    mergedType |= 0;
    let changed = false;
    for (let inputSourceControl of this._inputSourceControls ?? [])
      if (
        inputSourceControl.id === sourceId &&
        inputSourceControl.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE
      ) {
        inputSourceControl.changeMergedType(mergedType);
        changed = true;
        break;
      }
    if (!changed) {
      this._editedElement.setMergedType(sourceId, mergedType);
    }
    for (let advancedSection of this._advancedInputSourceSections ?? [])
      if (advancedSection.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE && advancedSection.id === sourceId) {
        advancedSection.syncSourceType(
          this._editedElement.mergedSourceOptions(sourceId),
          this._editedElement.getMergedType(sourceId),
        );
      }
    let inputSourceClaimOwner = this.findInputSourceClaimOwner(WiredInputSourcePicker.MERGED_SOURCE, sourceId);
    if (inputSourceClaimOwner != null) {
      inputSourceClaimOwner.syncClaimedSourceType(this._editedElement.getMergedType(sourceId));
      inputSourceClaimOwner.refreshClaimedSourceVisibility();
    }
  }
  updateSourceContainer(baseSourceType, sourceId) {
    baseSourceType |= 0;
    sourceId |= 0;
    for (let inputSourceControl of this._inputSourceControls ?? [])
      if (inputSourceControl.baseSourceType === baseSourceType && inputSourceControl.id === sourceId) {
        inputSourceControl.refresh(this._editing, this._editedElement);
      }
    this.findInputSourceClaimOwner(baseSourceType, sourceId)?.refreshClaimedSourceVisibility();
  }
  validateInputSourceClaims(defaultElement) {
    let claimKeys = new Set();
    let length = defaultElement.mergedSelections().length;
    for (let claimOwner of this._inputSourceClaimOwners ?? []) {
      let claimKey = `${claimOwner.claimedBaseSourceType}:${claimOwner.claimedSourceId}`;
      if (claimKeys.has(claimKey)) throw new Error(`Duplicate wired input source claim for ${claimKey}`);
      claimKeys.add(claimKey);
      if (
        claimOwner.claimedBaseSourceType === WiredInputSourcePicker.MERGED_SOURCE &&
        (claimOwner.claimedSourceId < 0 || claimOwner.claimedSourceId >= length)
      )
        throw new Error(
          `Wired input source claim has invalid merged source id ${claimOwner.claimedSourceId} (configured merged source count: ${length})`,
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
      for (let formValidationSource of this._formValidationSources ?? []) formValidationSource.hideDetachedWindows();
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
        this._stuffs1 = new Map(this._editing.stuffIds.map((stuffId) => [stuffId, true]));
        this._stuffs2 = new Map(this._editing.stuffIds2.map((stuffId) => [stuffId, true]));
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
    for (let advancedSection of this._advancedInputSourceSections ?? [])
      if (advancedSection.control.usesNonDefaultSelection) return true;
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
  getStyleByName(name) {
    return this._wiredStyles.get(name) ?? null;
  }
  setPreferredWiredStyleByName(name) {
    let wiredStyle = this._wiredStyles.get(UserDefinedRoomEventsCtrl.sanitizeStyleKey(name)) ?? null;
    if (wiredStyle !== this._preferredWiredStyle) {
      this.clearCache();
      this._preferredWiredStyle = wiredStyle;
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
  update(updateMode = UserDefinedRoomEventsCtrl.UPDATE_MODE_NORMAL, wiredId = -1) {
    if (this._editing == null || this._editedElement == null) return;
    let validationError = this.validateForm();
    if (validationError != null) {
      this._roomEvents.windowManager.alert("${wiredfurni.error.title}", validationError, 0, null);
      return;
    }
    this._updateMode = updateMode;
    if (wiredId === -1) {
      wiredId = this._editing.id;
    }
    this.storeFormInEdited();
    if (this._footerPreset != null) {
      this._footerPreset.saveButtonDisabled = true;
    }
    this._roomEvents.send(this.createUpdateComposer(wiredId));
  }
  validateForm() {
    for (let formValidationSource of this._formValidationSources ?? []) {
      let validationError = formValidationSource.validationError;
      if (validationError != null) return validationError;
    }
    return this._editedElement.validate();
  }
  onGuildMemberships(guildMembershipsMessageEvent) {
    this._editedElement?.onGuildMemberships(guildMembershipsMessageEvent);
  }
  clearCache() {
    this.close();
    for (let cache of this._configurationCache.values()) cache.frame.dispose();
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
  resolveVariableElement(element, triggerable) {
    return !(triggerable instanceof VariableDefinition) || element == null
      ? null
      : TypeCast.as({ value: element, guard: isVariableElement });
  }
  determineActiveWiredStyle() {
    let defaultStyle = this._preferredWiredStyle ?? this._wiredStyles.get(UserDefinedRoomEventsCtrl.STYLE_DEFAULT);
    if (this._editing == null || this._editedElement == null)
      return this._wiredStyles.get(VolterWiredStyle.NAME) ?? defaultStyle;
    let floorItemData = this._roomEvents.sessionDataManager.getFloorItemData(this._editing.stuffTypeId);
    if (floorItemData != null) {
      let className = floorItemData.className;
      if (className === "wf_ltdproto_act_toggle_state")
        return this._wiredStyles.get(VolterYellowWiredStyle.NAME) ?? defaultStyle;
      if (className === "wf_proto_trg_at_given_time")
        return this._wiredStyles.get(VolterBlueWiredStyle.NAME) ?? defaultStyle;
      if (className === "wf_proto_cnd_trggrer_on_frn")
        return this._wiredStyles.get(VolterGreenWiredStyle.NAME) ?? defaultStyle;
    }
    return defaultStyle;
  }
  getCacheKey(holder, triggerable) {
    return `${holder.getKey()}-${this._activeWiredStyle.name}-${holder.getElementByCode(triggerable.code).code}`;
  }
  static getInputSourceTopologySignature(triggerable) {
    let inputSourcesConf = triggerable.inputSourcesConf;
    return `${triggerable.advancedMode ? "1" : "0"}:${inputSourcesConf.amountFurniSelections}:${inputSourcesConf.amountUserSelections}:${inputSourcesConf.isDualFurniPickingMode() ? "1" : "0"}`;
  }
  discardCachedConfiguration(cacheKey, wiredConfigurationCache) {
    for (let formValidationSource of wiredConfigurationCache.formValidationSources ?? [])
      formValidationSource.hideDetachedWindows();
    let desktop = this._roomEvents.windowManager.getDesktop(1);
    if (desktop != null && wiredConfigurationCache.frame.window.parent === desktop) {
      desktop.removeChild(wiredConfigurationCache.frame.window);
    }
    wiredConfigurationCache.frame.dispose();
    this._configurationCache.delete(cacheKey);
  }
  loadFromCache(holder, triggerable) {
    let cacheKey = this.getCacheKey(holder, triggerable);
    let cache = this._configurationCache.get(cacheKey);
    if (cache == null) return false;
    let inputSourceTopologySignature = UserDefinedRoomEventsCtrl.getInputSourceTopologySignature(triggerable);
    return cache.inputSourceTopologySignature !== inputSourceTopologySignature
      ? (this.discardCachedConfiguration(cacheKey, cache), false)
      : ((this._frame = cache.frame),
        (this._headerPreset = cache.headerPreset),
        (this._selectorOptionsPreset = cache.selectorOptionsPreset),
        (this._furniPicksSectionPreset = cache.furniPicksSectionPreset),
        (this._delayPreset = cache.delayPreset),
        (this._advancedSettingsWrapperPreset = cache.advancedSettingsWrapperPreset),
        (this._conditionQuantifierOptions = cache.conditionQuantifierOptions),
        (this._inputSourceClaimOwners = cache.inputSourceClaimOwners),
        (this._formValidationSources = cache.formValidationSources),
        (this._inputSourceControls = cache.inputSourceControls),
        (this._advancedInputSourceSections = cache.advancedInputSourceSections),
        (this._inputSourceTopologySignature = inputSourceTopologySignature),
        (this._footerPreset = cache.footerPreset),
        (this._initialWidth = cache.initialWidth),
        this.inspectPickFurnisCaption("loadFromCache.afterAssign"),
        true);
  }
  storeInCache(holder, triggerable) {
    this._configurationCache.set(
      this.getCacheKey(holder, triggerable),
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
    let holder = this.resolveHolder();
    if (holder == null || this._editing == null || this._editedElement == null) return false;
    this._inputSourceTopologySignature = UserDefinedRoomEventsCtrl.getInputSourceTopologySignature(this._editing);
    if (this.useCache && this.loadFromCache(holder, this._editing)) {
      this.showFrame();
      return true;
    }
    let wiredUIBuilder = new WiredUIBuilder(
      this._presetManager,
      this.close.bind(this),
      holder.getKey(),
      this._editedElement.code,
      this.isResizeEnabled,
    );
    this.createHeader(this._editing, holder, this._editedElement, wiredUIBuilder);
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
      this.storeInCache(holder, this._editing);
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
  createHeader(triggerable, holder, defaultElement, wiredUIBuilder) {
    let buttonMode = HeaderPreset.BUTTON_MODE_NONE;
    if (defaultElement.hasStateSnapshot) {
      buttonMode = HeaderPreset.BUTTON_MODE_SNAPSHOT;
    }
    let variableElement = this.resolveVariableElement(defaultElement, triggerable);
    if (this._roomEvents.wiredMenu.isEnabled && variableElement != null) {
      buttonMode = HeaderPreset.BUTTON_MODE_VARIABLE_MENU;
    }
    if (defaultElement instanceof WriteToLogs) {
      buttonMode = HeaderPreset.BUTTON_MODE_VIEW_LOGS;
    }
    if (defaultElement instanceof VariablesWebApiAddon) {
      buttonMode = HeaderPreset.BUTTON_MODE_API_DOCS;
    }
    this._headerPreset = this._presetManager.createHeaderPreset(
      this.getElementName(triggerable.stuffTypeId),
      holder,
      buttonMode,
      this.applySnapshot,
      this.viewVariableInMenu,
      this.viewLogs,
      this.openApiDocs,
      hasHeaderSourceTypeSelector(defaultElement) ? defaultElement.getHeaderSourceTypeSelectorParam(triggerable) : null,
    );
    wiredUIBuilder.addElements(this._headerPreset);
  }
  createInputs(triggerable, defaultElement, wiredUIBuilder) {
    if (defaultElement.inputMode !== DefaultElement.INPUTS_TYPE_UI_BUILDER) return;
    let wiredUIElementCollector = new WiredUIElementCollector(this._presetManager);
    defaultElement.setRoomEvents(this._roomEvents);
    defaultElement.buildInputs(this._presetManager, this._activeWiredStyle, wiredUIElementCollector);
    for (let collectedElement of wiredUIElementCollector.collectedElements)
      wiredUIBuilder.addElements(collectedElement);
  }
  createSelectorOptions(triggerable, wiredUIBuilder) {
    if (triggerable instanceof SelectorDefinition) {
      this._selectorOptionsPreset = this._presetManager.createCheckboxGroup([
        new CheckboxOptionParam("${wiredfurni.params.selector_option.0}"),
        new CheckboxOptionParam("${wiredfurni.params.selector_option.1}"),
      ]);
      wiredUIBuilder.addElements(
        this._presetManager.createSection(
          "${wiredfurni.params.selector_options_selector}",
          this._selectorOptionsPreset,
        ),
      );
    }
  }
  createFurniPicks(wiredUIBuilder) {
    if (!this.isStuffSelectionMode() || this.hidePickFurniInstructions) return;
    let textParam = new TextParam(TextParam.MODE_MULTILINE, false, 0, false, TextFieldAutoSize.LEFT);
    textParam.textColor = this._activeWiredStyle.softTextColor;
    this._furniPicksSectionPreset = this._presetManager.createSection(
      "${" + UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY + "}",
      this._presetManager.createText("${wiredfurni.pickfurnis.desc}", textParam),
    );
    wiredUIBuilder.addElements(this._furniPicksSectionPreset);
    this.inspectPickFurnisCaption("createFurniPicks.afterCreate");
  }
  createDelaySection(triggerable, value, wiredUIBuilder) {
    let delayableElement = TypeCast.as({ value, guard: isDelayableElement });
    if (!(!(triggerable instanceof ActionDefinition) || delayableElement == null || !delayableElement.allowDelaying)) {
      this._delayPreset = this._presetManager.createActionDelaySection();
      wiredUIBuilder.addElements(this._delayPreset);
    }
  }
  getQuantifierKey(conditionDefinition) {
    let quantifierName =
      conditionDefinition.quantifierType === QuantifierType.QUANTIFIER_FURNI
        ? "furni"
        : conditionDefinition.quantifierType === QuantifierType.QUANTIFIER_USERS
          ? "users"
          : conditionDefinition.quantifierType === QuantifierType.QUANTIFIER_VARIABLES
            ? "variables"
            : "";
    quantifierName += conditionDefinition.isInvert ? ".neg." : ".";
    return "wiredfurni.params.quantifier." + quantifierName;
  }
  createAdvancedSections(triggerable, defaultElement, wiredUIBuilder) {
    let inputSourcesConf = triggerable.inputSourcesConf;
    let hasFurniSelections = inputSourcesConf.amountFurniSelections > 0;
    let hasUserSelections = inputSourcesConf.amountUserSelections > 0;
    let conditionDefinition = triggerable instanceof ConditionDefinition ? triggerable : null;
    let hasQuantifier =
      conditionDefinition != null && conditionDefinition.quantifierType !== QuantifierType.QUANTIFIER_NONE;
    if (!(triggerable.advancedMode && (hasFurniSelections || hasUserSelections || hasQuantifier))) return;
    let sections = [];
    if (hasQuantifier) {
      let quantifierKey = this.getQuantifierKey(conditionDefinition);
      this._conditionQuantifierOptions = this._presetManager.createRadioGroup([
        new RadioButtonParam(0, "${" + quantifierKey + "0}"),
        new RadioButtonParam(1, "${" + quantifierKey + "1}"),
      ]);
      sections.push(
        this._presetManager.createSection(
          "${wiredfurni.params.quantifier_selection}",
          this._conditionQuantifierOptions,
        ),
      );
    }
    if (hasFurniSelections || hasUserSelections) {
      this.createAdvancedInputSources(triggerable, defaultElement);
    }
    for (let advancedSection of this._advancedInputSourceSections ?? []) sections.push(advancedSection);
    if (sections.length !== 0) {
      this._advancedSettingsWrapperPreset = this._presetManager.createAdvancedSettingsWrapperPreset(
        sections,
        defaultElement.advancedAlwaysVisible(),
      );
      wiredUIBuilder.addElements(this._advancedSettingsWrapperPreset);
    }
  }
  createAdvancedInputSources(triggerable, defaultElement) {
    let inputSourcesConf = triggerable.inputSourcesConf;
    let mergedSelections = defaultElement.mergedSelections();
    let mergedFurniIndexes = [];
    let mergedUserIndexes = [];
    for (let mergedSelection of mergedSelections) {
      mergedFurniIndexes.push(mergedSelection[0]);
      mergedUserIndexes.push(mergedSelection[1]);
    }
    for (let i = 0; i < inputSourcesConf.amountFurniSelections; i++) {
      if (mergedFurniIndexes.includes(i)) continue;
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
      if (mergedUserIndexes.includes(i)) continue;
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
    for (let i = 0; i < mergedSelections.length; i++) {
      let title = "${" + defaultElement.mergedSelectionTitle(i) + "}";
      let inputSourceControlPreset = this._presetManager.createInputSourceControlPreset(
        WiredInputSourcePicker.MERGED_SOURCE,
        i,
        inputSourcesConf.isDualFurniPickingMode(),
      );
      this._inputSourceControls.push(inputSourceControlPreset);
      let inputSourceClaimOwner = this.findInputSourceClaimOwner(WiredInputSourcePicker.MERGED_SOURCE, i);
      if (inputSourceClaimOwner != null) {
        inputSourceClaimOwner.attachInputSourceControl(title, inputSourceControlPreset);
      } else {
        this._advancedInputSourceSections.push(
          this._presetManager.createInputSourceSection(
            title,
            inputSourceControlPreset,
            defaultElement.mergedSourceOptions(i),
            defaultElement.hasCustomTypePicker(i),
          ),
        );
      }
    }
  }
  findInputSourceClaimOwner(baseSourceType, sourceId) {
    for (let claimOwner of this._inputSourceClaimOwners ?? [])
      if (claimOwner.claimedBaseSourceType === baseSourceType && claimOwner.claimedSourceId === sourceId)
        return claimOwner;
    return null;
  }
  createFooter(wiredUIBuilder) {
    this._footerPreset = this._presetManager.createFooterPreset(this.save, () => this.close());
    wiredUIBuilder.addElements(this._footerPreset);
  }
  fixQuantifierNames() {
    if (this._conditionQuantifierOptions == null) return;
    let conditionDefinition = this._editing instanceof ConditionDefinition ? this._editing : null;
    if (conditionDefinition == null) return;
    let quantifierKey = this.getQuantifierKey(conditionDefinition);
    this._conditionQuantifierOptions.get(0).text = "${" + quantifierKey + "0}";
    this._conditionQuantifierOptions.get(1).text = "${" + quantifierKey + "1}";
  }
  refreshName() {
    if (this._editing != null) {
      this._headerPreset?.updateName(this.getElementName(this._editing.stuffTypeId));
    }
  }
  onEditStartUpdateCommonUI() {
    if (this._editing == null || this._editedElement == null || this._frame == null) return;
    this.refreshName();
    if (this._selectorOptionsPreset != null && this._editing instanceof SelectorDefinition) {
      this._selectorOptionsPreset.get(0).selected = this._editing.isFilter;
      this._selectorOptionsPreset.get(1).selected = this._editing.isInvert;
    }
    let variableElement = this.resolveVariableElement(this._editedElement, this._editing);
    if (variableElement != null && this._roomEvents.wiredMenu.isEnabled && this._headerPreset != null) {
      this._headerPreset.buttonVisible = variableElement.initialVariableName.length > 0;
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
    for (let inputSourceControl of this._inputSourceControls ?? [])
      inputSourceControl.refresh(this._editing, this._editedElement);
    for (let advancedSection of this._advancedInputSourceSections ?? [])
      if (advancedSection.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE) {
        advancedSection.syncSourceType(
          this._editedElement.mergedSourceOptions(advancedSection.id),
          this._editedElement.getMergedType(advancedSection.id),
        );
      }
    for (let claimOwner of this._inputSourceClaimOwners ?? []) {
      claimOwner.syncClaimedSourceType(this._editedElement.getMergedType(claimOwner.claimedSourceId));
      claimOwner.refreshClaimedSourceVisibility();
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
        (this._variablesCallback = (variables) => {
          this._variablesCallback = null;
          triggerable.wiredContext.roomVariablesList?.synchronize(variables);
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
  confirmCallback = __name((alertWindow, event) => {
    alertWindow.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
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
  createUpdateComposer(wiredId) {
    let stuffIds = this.getStuffIds();
    let secondaryStuffIds = this.getStuffIds2();
    return this._editing instanceof TriggerDefinition
      ? new UpdateTriggerMessageComposer(
          wiredId,
          this.resolveIntParams(),
          this.resolveVariableIds(),
          this.resolveStringParam(),
          stuffIds,
          secondaryStuffIds,
          this.resolveFurniSources(),
          this.resolveUserSources(),
        )
      : this._editing instanceof ActionDefinition
        ? new UpdateActionMessageComposer(
            wiredId,
            this.resolveIntParams(),
            this.resolveVariableIds(),
            this.resolveStringParam(),
            stuffIds,
            secondaryStuffIds,
            this.getActionDelay(),
            this.resolveFurniSources(),
            this.resolveUserSources(),
          )
        : this._editing instanceof ConditionDefinition
          ? new UpdateConditionMessageComposer(
              wiredId,
              this.resolveIntParams(),
              this.resolveVariableIds(),
              this.resolveStringParam(),
              stuffIds,
              secondaryStuffIds,
              this.resolveQuantifier(),
              this.resolveFurniSources(),
              this.resolveUserSources(),
            )
          : this._editing instanceof AddonDefinition
            ? new UpdateAddonMessageComposer(
                wiredId,
                this.resolveIntParams(),
                this.resolveVariableIds(),
                this.resolveStringParam(),
                stuffIds,
                secondaryStuffIds,
                this.resolveFurniSources(),
                this.resolveUserSources(),
              )
            : this._editing instanceof SelectorDefinition
              ? new UpdateSelectorMessageComposer(
                  wiredId,
                  this.resolveIntParams(),
                  this.resolveVariableIds(),
                  this.resolveStringParam(),
                  stuffIds,
                  secondaryStuffIds,
                  this.resolveFilterField(),
                  this.resolveInverseField(),
                  this.resolveFurniSources(),
                  this.resolveUserSources(),
                )
              : new UpdateVariableMessageComposer(
                  wiredId,
                  this.resolveIntParams(),
                  this.resolveVariableIds(),
                  this.resolveStringParam(),
                  stuffIds,
                  secondaryStuffIds,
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
    let variableElement = this.resolveVariableElement(this._editedElement, this._editing);
    if (!(variableElement == null || variableElement.initialVariableName.length === 0)) {
      this._roomEvents.context.createLinkEvent(
        `wiredmenu/open/variable_overview/${variableElement.initialVariableName}`,
      );
    }
  }, "viewVariableInMenu");
  viewLogs = __name(() => {
    this._roomEvents.context.createLinkEvent("wiredmenu/logs");
  }, "viewLogs");
  openApiDocs = __name(() => {
    HabboWebTools.openWebPageAndMinimizeClient(this._roomEvents.getProperty("wired.api.docs.link"));
  }, "openApiDocs");
  showWiredToast(message) {
    this._roomEvents.notifications.addItem(message, NotificationType.WIRED, null, null, {
      [NotificationExtraDataKey.TIME_DISPLAY]: 2500,
    });
  }
  resolveIntParams() {
    return this._editedElement?.readIntParamsFromForm() ?? [];
  }
  resolveVariableIds() {
    return (this._editedElement?.readVariableIdsFromForm() ?? []).map((variableId) => `${variableId}`);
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
        for (let inputSourceControl of this._inputSourceControls ?? [])
          inputSourceControl.refresh(this._editing, this._editedElement);
      for (let claimOwner of this._inputSourceClaimOwners ?? []) claimOwner.refreshClaimedSourceVisibility();
      this._frame.updateButtonDisabledStates();
    }
  }
  getElementName(stuffTypeId) {
    let floorItemData = this._roomEvents.sessionDataManager.getFloorItemData(stuffTypeId);
    return floorItemData == null ? `NAME: ${stuffTypeId}` : floorItemData.localizedName;
  }
  isOwner(furniId) {
    let model = this._roomEvents.roomEngine
      .getRoomObject(this._roomEvents.roomId, furniId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE)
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
  inspectPickFurnisCaption(label) {
    let localizationRaw = this._roomEvents.localization.getLocalizationRaw(
      UserDefinedRoomEventsCtrl.PICK_FURNIS_CAPTION_KEY,
    );
    let parameters = localizationRaw?._parameters;
    let listeners = localizationRaw?._listeners;
    let parameterSnapshot =
      parameters instanceof globalThis.Map
        ? Object.fromEntries(
            Array.from(parameters.entries()).map(([key, parameter]) => [
              key,
              { id: parameter?.id ?? null, value: parameter?.value ?? null },
            ]),
          )
        : null;
  }
};
