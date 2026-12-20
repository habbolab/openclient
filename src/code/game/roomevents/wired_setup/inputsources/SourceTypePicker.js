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
  initialize(e, t) {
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
    for (let a of e) {
      let s;
      if (this._options.hasKey(a)) {
        s = this._options.getValue(a);
      } else {
        s = new SourceTypeOption(this, this._optionItemTemplate.clone(), a);
        this._options.add(a, s);
      }
      if (this._firstOption == null) {
        this._firstOption = s;
      }
      this._lastOption = s;
      sourceOptionsList.addListItem(s.container);
      if (a === t) {
        this._activeOption = s;
      }
    }
    if (this._activeOption != null) {
      this._activeOption.activate();
    } else {
      if (e.length > 0) {
        this.onClick(this._options.getValue(e[0]));
      }
    }
  }
  select(e) {
    for (let t of this._options.getValues())
      if (e === t.option) {
        this.onClick(t);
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
  set disabled(e) {
    let t = e ? 0.5 : 1;
    this.marginLeft.blend = t;
    this.marginRight.blend = t;
    for (let r of this._options.getValues()) r.disabled = e;
  }
  set visible(e) {
    this._container.visible = e;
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
      for (let e of this._options.getValues()) e.dispose();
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
