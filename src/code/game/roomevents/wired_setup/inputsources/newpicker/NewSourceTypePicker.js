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
  initialize(e, t) {
    this._initializing = true;
    if (this._activeOption != null) {
      this._activeOption.deactivate();
      this._activeOption = null;
    }
    this.clear();
    this._options = new HabboMap();
    this._splitters = [];
    for (let i = 0; i < e.length; i += 1) {
      let a = e[i];
      let s;
      if (i === 0) {
        s = this._firstOptionTemplate.clone();
      } else {
        if (i === e.length - 1) {
          s = this._lastOptionTemplate.clone();
        } else {
          s = this._middleOptionTemplate.clone();
        }
      }
      let newSourceTypeOption = new NewSourceTypeOption(this, s, a);
      this._options.add(a, newSourceTypeOption);
      this._container.addListItem(newSourceTypeOption.container);
      if (a === t) {
        this._activeOption = newSourceTypeOption;
      }
      if (i !== e.length - 1) {
        let d = this._splitterTemplate.clone();
        this._container.addListItem(d);
        this._splitters.push(d);
      }
    }
    if (this._activeOption != null) {
      this._activeOption.activate();
    } else {
      if (e.length > 0) {
        this.onClick(this._options.getValue(e[0]));
      }
    }
    this._initializing = false;
    this.updateColorings();
  }
  select(e) {
    for (let t of this._options.getValues())
      if (e === t.option) {
        this.onClick(t);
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
        let t = this._splitters[i];
        let valueByIndex = this._options.getValueByIndex(i);
        let valueByIndex2 = this._options.getValueByIndex(i + 1);
        let s = 16777215;
        if (valueByIndex.active || (!valueByIndex2.active && valueByIndex.hovered)) {
          s = valueByIndex.color;
        } else {
          if (valueByIndex2.active || valueByIndex2.hovered) {
            s = valueByIndex2.color;
          }
        }
        s = this.multiplyColors(this._splitterBaseColor, s);
        s = (t.getChildAt(0).color & (255 << 24)) | (s & 16777215);
        t.getChildAt(0).color = s;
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
    for (let e of this._options.getValues()) e.dispose();
    for (let e of this._splitters) e.dispose();
  }
  multiplyColors(e, t) {
    let r = (((e >> 16) & 255) * ((t >> 16) & 255)) / 255;
    let a = (((e >> 8) & 255) * ((t >> 8) & 255)) / 255;
    let s = ((e & 255) * (t & 255)) / 255;
    return (r << 16) | (a << 8) | s;
  }
};
