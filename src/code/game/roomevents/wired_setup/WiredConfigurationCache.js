var WiredConfigurationCache = class {
  constructor(
    frame,
    headerPreset,
    selectorOptionsPreset,
    furniPicksSectionPreset,
    delayPreset,
    advancedSettingsWrapperPreset,
    conditionQuantifierOptions,
    inputSourceClaimOwners,
    formValidationSources,
    inputSourceControls,
    advancedInputSourceSections,
    inputSourceTopologySignature,
    footerPreset,
    initialWidth,
  ) {
    this._frame = frame;
    this._headerPreset = headerPreset;
    this._selectorOptionsPreset = selectorOptionsPreset;
    this._furniPicksSectionPreset = furniPicksSectionPreset;
    this._delayPreset = delayPreset;
    this._advancedSettingsWrapperPreset = advancedSettingsWrapperPreset;
    this._conditionQuantifierOptions = conditionQuantifierOptions;
    this._inputSourceClaimOwners = inputSourceClaimOwners;
    this._formValidationSources = formValidationSources;
    this._inputSourceControls = inputSourceControls;
    this._advancedInputSourceSections = advancedInputSourceSections;
    this._inputSourceTopologySignature = inputSourceTopologySignature;
    this._footerPreset = footerPreset;
    this._initialWidth = initialWidth;
  }
  static {
    __name(this, "WiredConfigurationCache");
  }
  get frame() {
    return this._frame;
  }
  get headerPreset() {
    return this._headerPreset;
  }
  get selectorOptionsPreset() {
    return this._selectorOptionsPreset;
  }
  get furniPicksSectionPreset() {
    return this._furniPicksSectionPreset;
  }
  get delayPreset() {
    return this._delayPreset;
  }
  get advancedSettingsWrapperPreset() {
    return this._advancedSettingsWrapperPreset;
  }
  get conditionQuantifierOptions() {
    return this._conditionQuantifierOptions;
  }
  get inputSourceClaimOwners() {
    return this._inputSourceClaimOwners;
  }
  get formValidationSources() {
    return this._formValidationSources;
  }
  get inputSourceControls() {
    return this._inputSourceControls;
  }
  get advancedInputSourceSections() {
    return this._advancedInputSourceSections;
  }
  get inputSourceTopologySignature() {
    return this._inputSourceTopologySignature;
  }
  get footerPreset() {
    return this._footerPreset;
  }
  get initialWidth() {
    return this._initialWidth;
  }
};
