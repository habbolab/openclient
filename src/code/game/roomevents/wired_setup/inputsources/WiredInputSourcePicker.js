var WiredInputSourcePicker = class WiredInputSourcePicker {
  constructor(roomEvents, sourceType, id) {
    this._roomEvents = roomEvents;
    this._sourceType = sourceType;
    this._id = id;
    if (this._sourceType === WiredInputSourcePicker.MERGED_SOURCE) {
      this._selectionCache = new Map();
    }
  }
  static {
    __name(this, "WiredInputSourcePicker");
  }
  static FURNI_SOURCE = 0;
  static USER_SOURCE = 1;
  static MERGED_SOURCE = 2;
  static STUFF_PICKING_MODE_NONE = 0;
  static STUFF_PICKING_MODE_1 = 1;
  static STUFF_PICKING_MODE_2 = 2;
  _disposed = false;
  _triggerable = null;
  _element = null;
  _selectionCache = null;
  _selectedText = "";
  _stuffPickingSpecialMode = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
  _isButtonsDisabled = false;
  _disabled = false;
  _usesNonDefaultSelection = false;
  _hasMeaningfulSelection = false;
  get disposed() {
    return this._disposed;
  }
  get sourceType() {
    return this._sourceType;
  }
  set sourceType(sourceType) {
    sourceType |= 0;
    let pickerClass = WiredInputSourcePicker;
    if (this._sourceType !== pickerClass.MERGED_SOURCE || this._triggerable == null || this._element == null) return;
    let mergedSelection = this.getMergedSelection(this._element);
    if (mergedSelection == null) return;
    let mergedType = this._element.getMergedType(this._id);
    let furniIndex = mergedSelection[0] | 0;
    let userIndex = mergedSelection[1] | 0;
    let selectedSources = pickerClass.getSelectedSources(this._triggerable, mergedType);
    if (mergedType === pickerClass.FURNI_SOURCE && pickerClass.hasIndex(selectedSources, furniIndex)) {
      this._selectionCache.set(mergedType, selectedSources[furniIndex]);
    } else {
      if (mergedType === pickerClass.USER_SOURCE && pickerClass.hasIndex(selectedSources, userIndex)) {
        this._selectionCache.set(mergedType, selectedSources[userIndex]);
      }
    }
    this._element.setMergedType(this._id, sourceType);
    let selectionIndex =
      sourceType === pickerClass.FURNI_SOURCE ? furniIndex : sourceType === pickerClass.USER_SOURCE ? userIndex : 0;
    if (sourceType === pickerClass.FURNI_SOURCE || sourceType === pickerClass.USER_SOURCE) {
      let allowedSources = pickerClass.getAllowedSources(
        this._triggerable.inputSourcesConf,
        sourceType,
        selectionIndex,
      );
      selectedSources = pickerClass.getSelectedSources(this._triggerable, sourceType);
      if (
        allowedSources != null &&
        allowedSources.length > 0 &&
        pickerClass.hasIndex(selectedSources, selectionIndex)
      ) {
        let cachedSource = this._selectionCache.get(sourceType);
        selectedSources[selectionIndex] =
          cachedSource !== void 0 && allowedSources.includes(cachedSource) ? cachedSource : allowedSources[0];
      }
    }
    this.refreshContainer(this._triggerable, this._element);
  }
  get id() {
    return this._id;
  }
  get selectedText() {
    return this._selectedText;
  }
  get isButtonsDisabled() {
    return this._isButtonsDisabled;
  }
  get stuffPickingSpecialMode() {
    return this._stuffPickingSpecialMode;
  }
  get disabled() {
    return this._disabled;
  }
  onChangeInputSource(event) {
    let pickerClass = WiredInputSourcePicker;
    if (this._triggerable == null || this._element == null) return;
    let sourceType = this._sourceType;
    let selectionIndex = this._id;
    if (sourceType !== pickerClass.FURNI_SOURCE && sourceType !== pickerClass.USER_SOURCE) {
      let mergedSelection = this.getMergedSelection(this._element);
      if (mergedSelection == null) return;
      sourceType = this._element.getMergedType(this._id);
      if (sourceType === pickerClass.FURNI_SOURCE) selectionIndex = mergedSelection[0] | 0;
      else if (sourceType === pickerClass.USER_SOURCE) selectionIndex = mergedSelection[1] | 0;
      else return;
    }
    let allowedSources = pickerClass.getAllowedSources(this._triggerable.inputSourcesConf, sourceType, selectionIndex);
    let selectedSources = pickerClass.getSelectedSources(this._triggerable, sourceType);
    if (allowedSources == null || allowedSources.length === 0 || !pickerClass.hasIndex(selectedSources, selectionIndex))
      return;
    let sourceIndex = allowedSources.indexOf(selectedSources[selectionIndex]);
    if (sourceIndex === -1) {
      sourceIndex = 0;
    } else {
      sourceIndex = event
        ? (sourceIndex + 1) % allowedSources.length
        : (sourceIndex - 1 + allowedSources.length) % allowedSources.length;
    }
    selectedSources[selectionIndex] = allowedSources[sourceIndex];
    this.refreshContainer(this._triggerable, this._element);
  }
  refreshContainer(triggerable, element) {
    if (triggerable == null || element == null) return;
    if (this._triggerable !== triggerable || this._element !== element) {
      this._triggerable = triggerable;
      this._element = element;
      if (this._sourceType === WiredInputSourcePicker.MERGED_SOURCE) {
        this._selectionCache = new Map();
      }
    }
    let pickerClass = WiredInputSourcePicker;
    let selectedSource = 0;
    let typeName = "";
    let sourceType = -1;
    let selectionIndex = -1;
    let buttonsDisabled = false;
    if (this._sourceType === pickerClass.FURNI_SOURCE) {
      typeName = "furni";
      sourceType = pickerClass.FURNI_SOURCE;
      selectionIndex = this._id;
    } else if (this._sourceType === pickerClass.USER_SOURCE) {
      typeName = "users";
      sourceType = pickerClass.USER_SOURCE;
      selectionIndex = this._id;
    } else {
      let mergedSelection = this.getMergedSelection(element);
      let mergedType = element.getMergedType(this._id);
      if (mergedSelection != null && mergedType === pickerClass.FURNI_SOURCE) {
        typeName = "furni";
        sourceType = pickerClass.FURNI_SOURCE;
        selectionIndex = mergedSelection[0] | 0;
      } else {
        if (mergedSelection != null && mergedType === pickerClass.USER_SOURCE) {
          typeName = "users";
          sourceType = pickerClass.USER_SOURCE;
          selectionIndex = mergedSelection[1] | 0;
        } else {
          buttonsDisabled = true;
          typeName = pickerClass.getTypeNameForSource(mergedType);
        }
      }
    }
    let selectedSources = pickerClass.getSelectedSources(triggerable, sourceType);
    if (pickerClass.hasIndex(selectedSources, selectionIndex)) {
      selectedSource = selectedSources[selectionIndex] | 0;
    }
    let allowedSources = pickerClass.getAllowedSources(triggerable.inputSourcesConf, sourceType, selectionIndex);
    let defaultSources = pickerClass.getDefaultSources(triggerable.inputSourcesConf, sourceType);
    this._usesNonDefaultSelection =
      pickerClass.hasIndex(selectedSources, selectionIndex) &&
      pickerClass.hasIndex(defaultSources, selectionIndex) &&
      selectedSource !== defaultSources[selectionIndex];
    this._hasMeaningfulSelection = allowedSources != null && allowedSources.length > 1;
    let localizationKey = buttonsDisabled
      ? `wiredfurni.params.sources.${typeName}`
      : `wiredfurni.params.sources.${typeName}.${selectedSource}`;
    let text = this._roomEvents.localization.getLocalization(localizationKey, localizationKey);
    this._stuffPickingSpecialMode = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
    if (typeName === "furni") {
      let dualPickingMode = triggerable.inputSourcesConf.isDualFurniPickingMode();
      let hidePickFurniInstructions = this.wiredCtrl.hidePickFurniInstructions;
      let stuffIds = null;
      let pickingMode = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
      if (
        selectedSource === InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1 ||
        selectedSource === InputSourcesConf.FURNI_SOURCE_SNAPSHOT
      ) {
        stuffIds = this.wiredCtrl.getStuffIds();
        pickingMode = WiredInputSourcePicker.STUFF_PICKING_MODE_1;
      } else {
        if (selectedSource === InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) {
          stuffIds = this.wiredCtrl.getStuffIds2();
          pickingMode = WiredInputSourcePicker.STUFF_PICKING_MODE_2;
        }
      }
      if (dualPickingMode && pickingMode !== WiredInputSourcePicker.STUFF_PICKING_MODE_NONE) {
        this._stuffPickingSpecialMode = pickingMode;
      }
      if (
        pickingMode !== pickerClass.STUFF_PICKING_MODE_NONE &&
        (dualPickingMode || (hidePickFurniInstructions && stuffIds != null))
      ) {
        this._hasMeaningfulSelection = true;
      }
      if ((dualPickingMode || hidePickFurniInstructions) && stuffIds != null) {
        text += ` [${stuffIds.length}/${triggerable.furniLimit}]`;
      }
    }
    this._isButtonsDisabled = buttonsDisabled;
    this._selectedText = text;
    this._disabled = element.isInputSourceDisabled(this._id, this._sourceType);
  }
  dispose() {
    if (!this._disposed) {
      this._roomEvents = null;
      this._triggerable = null;
      this._element = null;
      this._selectionCache = null;
      this._disposed = true;
    }
  }
  static getTypeNameForSource(sourceType) {
    return sourceType === WiredInputSourcePicker.FURNI_SOURCE
      ? "furni"
      : sourceType === WiredInputSourcePicker.USER_SOURCE
        ? "users"
        : sourceType === VariableExtraSourceTypes.CONTEXT_SOURCE
          ? "context"
          : sourceType === VariableExtraSourceTypes.GLOBAL_SOURCE
            ? "global"
            : "";
  }
  static getColorForSourceType(sourceType) {
    sourceType |= 0;
    return sourceType === this.USER_SOURCE
      ? 2526761
      : sourceType === this.FURNI_SOURCE
        ? 12228630
        : sourceType === VariableExtraSourceTypes.CONTEXT_SOURCE
          ? 11558430
          : 1934221;
  }
  get usesNonDefaultSelection() {
    return this._usesNonDefaultSelection;
  }
  get hasMeaningfulSelection() {
    return this._hasMeaningfulSelection;
  }
  static hasIndex(list, index) {
    return list != null && index >= 0 && index < list.length;
  }
  getMergedSelection(defaultElement) {
    if (defaultElement == null) return null;
    let mergedSelections = defaultElement.mergedSelections();
    if (!WiredInputSourcePicker.hasIndex(mergedSelections, this._id)) return null;
    let selection = mergedSelections[this._id];
    return Array.isArray(selection) && selection.length >= 2 ? selection : null;
  }
  static getAllowedSources(inputSourcesConf, sourceType, index) {
    return inputSourcesConf == null
      ? null
      : sourceType === this.FURNI_SOURCE && index >= 0 && index < inputSourcesConf.amountFurniSelections
        ? inputSourcesConf.getAllowedFurniSources(index)
        : sourceType === this.USER_SOURCE && index >= 0 && index < inputSourcesConf.amountUserSelections
          ? inputSourcesConf.getAllowedUserSources(index)
          : null;
  }
  static getSelectedSources(triggerable, sourceType) {
    return triggerable == null
      ? null
      : sourceType === this.FURNI_SOURCE
        ? triggerable.furniSourceTypes
        : sourceType === this.USER_SOURCE
          ? triggerable.userSourceTypes
          : null;
  }
  static getDefaultSources(inputSourcesConf, sourceType) {
    return inputSourcesConf == null
      ? null
      : sourceType === this.FURNI_SOURCE
        ? inputSourcesConf.defaultFurniSources
        : sourceType === this.USER_SOURCE
          ? inputSourcesConf.defaultUserSources
          : null;
  }
  get wiredCtrl() {
    return this._roomEvents.wiredCtrl;
  }
};
