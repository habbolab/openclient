var NewSourceTypePicker = class {
  constructor(e, t, r) {
    this._roomEvents = e;
    this._container = t;
    this._messageListener = r;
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
    for (let r = 0; r < e.length; r += 1) {
      let a = e[r];
      let s;
      if (r === 0) {
        s = this._firstOptionTemplate.clone();
      } else {
        if (r === e.length - 1) {
          s = this._lastOptionTemplate.clone();
        } else {
          s = this._middleOptionTemplate.clone();
        }
      }
      let o = new NewSourceTypeOption(this, s, a);
      this._options.add(a, o);
      this._container.addListItem(o.container);
      if (a === t) {
        this._activeOption = o;
      }
      if (r !== e.length - 1) {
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
  onClick(e) {
    if (e !== this._activeOption) {
      if (this._activeOption != null) {
        this._activeOption.deactivate();
        this._activeOption = null;
      }
      if (e != null) {
        this._activeOption = e;
        this._activeOption.activate();
        this._messageListener.sourceType = this._activeOption.option;
      }
    }
  }
  updateColorings() {
    if (!this._initializing)
      for (let e = 0; e < this._splitters.length; e += 1) {
        let t = this._splitters[e];
        let r = this._options.getValueByIndex(e);
        let a = this._options.getValueByIndex(e + 1);
        let s = 16777215;
        if (r.active || (!a.active && r.hovered)) {
          s = r.color;
        } else {
          if (a.active || a.hovered) {
            s = a.color;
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
