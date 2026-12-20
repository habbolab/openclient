var NewSourceTypePicker = class {
  constructor(roomEvents, container, messageListener) {
    this._roomEvents = roomEvents;
    this._container = container;
    this._messageListener = messageListener;
    this._firstOptionTemplate = this._container.getListItemAt(0);
    this._splitterTemplate = this._container.getListItemAt(1);
    this._splitterBaseColor = this._splitterTemplate.getChildAt(0).color & 16777215;
    this._middleOptionTemplate = this._container.getListItemAt(2);
    this._lastOptionTemplate = this._container.getListItemAt(4);
    this._container.removeListItems();
  }
  static {
    __name(this, "NewSourceTypePicker");
  }
  _options = new HabboMap();
  _splitters = [];
  _activeOption = null;
  _firstOptionTemplate;
  _middleOptionTemplate;
  _lastOptionTemplate;
  _splitterTemplate;
  _splitterBaseColor = 0;
  _initializing = false;
  _disposed = false;
  get roomEvents() {
    return this._roomEvents;
  }
  initialize(sourceTypes, activeSourceType) {
    this._initializing = true;
    if (this._activeOption != null) {
      this._activeOption.deactivate();
      this._activeOption = null;
    }
    this.clear();
    this._options = new HabboMap();
    this._splitters = [];
    for (let i = 0; i < sourceTypes.length; i += 1) {
      let sourceType = sourceTypes[i];
      let optionContainer;
      if (i === 0) {
        optionContainer = this._firstOptionTemplate.clone();
      } else {
        if (i === sourceTypes.length - 1) {
          optionContainer = this._lastOptionTemplate.clone();
        } else {
          optionContainer = this._middleOptionTemplate.clone();
        }
      }
      let newSourceTypeOption = new NewSourceTypeOption(this, optionContainer, sourceType);
      this._options.add(sourceType, newSourceTypeOption);
      this._container.addListItem(newSourceTypeOption.container);
      if (sourceType === activeSourceType) {
        this._activeOption = newSourceTypeOption;
      }
      if (i !== sourceTypes.length - 1) {
        let splitter = this._splitterTemplate.clone();
        this._container.addListItem(splitter);
        this._splitters.push(splitter);
      }
    }
    if (this._activeOption != null) {
      this._activeOption.activate();
    } else {
      if (sourceTypes.length > 0) {
        this.onClick(this._options.getValue(sourceTypes[0]));
      }
    }
    this._initializing = false;
    this.updateColorings();
  }
  select(sourceType) {
    for (let option of this._options.getValues())
      if (sourceType === option.option) {
        this.onClick(option);
      }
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
  updateColorings() {
    if (!this._initializing)
      for (let i = 0; i < this._splitters.length; i += 1) {
        let splitter = this._splitters[i];
        let valueByIndex = this._options.getValueByIndex(i);
        let nextValue = this._options.getValueByIndex(i + 1);
        let color = 16777215;
        if (valueByIndex.active || (!nextValue.active && valueByIndex.hovered)) {
          color = valueByIndex.color;
        } else {
          if (nextValue.active || nextValue.hovered) {
            color = nextValue.color;
          }
        }
        color = this.multiplyColors(this._splitterBaseColor, color);
        color = (splitter.getChildAt(0).color & (255 << 24)) | (color & 16777215);
        splitter.getChildAt(0).color = color;
      }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.clear();
      this._container?.dispose();
      this._container = null;
      this._firstOptionTemplate?.dispose();
      this._firstOptionTemplate = null;
      this._middleOptionTemplate?.dispose();
      this._middleOptionTemplate = null;
      this._lastOptionTemplate?.dispose();
      this._lastOptionTemplate = null;
      this._splitterTemplate?.dispose();
      this._splitterTemplate = null;
      this._options.dispose();
      this._splitters = [];
      this._activeOption = null;
      this._messageListener = null;
    }
  }
  clear() {
    this._container.removeListItems();
    for (let option of this._options.getValues()) option.dispose();
    for (let splitter of this._splitters) splitter.dispose();
  }
  multiplyColors(colorA, colorB) {
    let red = (((colorA >> 16) & 255) * ((colorB >> 16) & 255)) / 255;
    let green = (((colorA >> 8) & 255) * ((colorB >> 8) & 255)) / 255;
    let blue = ((colorA & 255) * (colorB & 255)) / 255;
    return (red << 16) | (green << 8) | blue;
  }
};
