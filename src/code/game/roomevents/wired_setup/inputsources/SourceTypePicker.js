var SourceTypePicker = class {
  constructor(roomEvents, container, messageListener) {
    this._roomEvents = roomEvents;
    this._container = container;
    this._messageListener = messageListener;
    this._optionItemTemplate = this.sourceOptionsList.getListItemAt(0);
    this.sourceOptionsList.removeListItems();
  }
  static {
    __name(this, "SourceTypePicker");
  }
  _options = new HabboMap();
  _activeOption = null;
  _firstOption = null;
  _lastOption = null;
  _disposed = false;
  _optionItemTemplate;
  get roomEvents() {
    return this._roomEvents;
  }
  get disposed() {
    return this._disposed;
  }
  initialize(sourceTypes, activeSourceType) {
    if (this._activeOption != null) {
      this._activeOption.deactivate();
      this._activeOption = null;
    }
    this._firstOption = null;
    this._lastOption = null;
    this.marginLeft.color = 4280427042;
    this.marginRight.color = 4280427042;
    let sourceOptionsList = this.sourceOptionsList;
    sourceOptionsList.removeListItems();
    for (let sourceType of sourceTypes) {
      let option;
      if (this._options.hasKey(sourceType)) {
        option = this._options.getValue(sourceType);
      } else {
        option = new SourceTypeOption(this, this._optionItemTemplate.clone(), sourceType);
        this._options.add(sourceType, option);
      }
      if (this._firstOption == null) {
        this._firstOption = option;
      }
      this._lastOption = option;
      sourceOptionsList.addListItem(option.container);
      if (sourceType === activeSourceType) {
        this._activeOption = option;
      }
    }
    if (this._activeOption != null) {
      this._activeOption.activate();
    } else {
      if (sourceTypes.length > 0) {
        this.onClick(this._options.getValue(sourceTypes[0]));
      }
    }
  }
  select(sourceType) {
    for (let option of this._options.getValues())
      if (sourceType === option.option) {
        this.onClick(option);
      }
  }
  colorHasUpdated(sourceTypeOption) {
    if (sourceTypeOption === this._firstOption) {
      this.marginLeft.color = 4278190080 | sourceTypeOption.backgroundColor();
    }
    if (sourceTypeOption === this._lastOption) {
      this.marginRight.color = 4278190080 | sourceTypeOption.backgroundColor();
    }
  }
  set disabled(disabled) {
    let blend = disabled ? 0.5 : 1;
    this.marginLeft.blend = blend;
    this.marginRight.blend = blend;
    for (let option of this._options.getValues()) option.disabled = disabled;
  }
  set visible(visible) {
    this._container.visible = visible;
  }
  onClick(activeOption) {
    if (activeOption !== this._activeOption) {
      if (this._activeOption != null) {
        this._activeOption.deactivate();
        this._activeOption = null;
      }
      if (activeOption != null) {
        this._activeOption = activeOption;
        this._activeOption.activate();
        this._messageListener.sourceType = this._activeOption.option;
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._optionItemTemplate?.dispose();
      this._optionItemTemplate = null;
      for (let option of this._options.getValues()) option.dispose();
      this._options.dispose();
      this._messageListener = null;
      this._container = null;
    }
  }
  get marginLeft() {
    return this._container.findChildByName("margin_item_color_left");
  }
  get marginRight() {
    return this._container.findChildByName("margin_item_color_right");
  }
  get sourceOptionsList() {
    return this._container.findChildByName("source_options_list");
  }
};
