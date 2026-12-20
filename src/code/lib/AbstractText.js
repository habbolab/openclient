var AbstractText = class extends ViewContainer {
  static {
    __name(this, "AbstractText");
  }
  constructor(e, styleClass) {
    let { text: r, resolution: a, style: s, anchor: o, width: d, height: c, roundPixels: f, ...l } = e;
    super({ ...l });
    this.batched = true;
    this._resolution = null;
    this._autoResolution = true;
    this._didTextUpdate = true;
    this._styleClass = styleClass;
    this.text = r ?? "";
    this.style = s;
    this.resolution = a ?? null;
    this.allowChildren = false;
    this._anchor = new ObservablePoint({
      _onUpdate: __name(() => {
        this.onViewUpdate();
      }, "_onUpdate"),
    });
    if (o) {
      this.anchor = o;
    }
    this.roundPixels = f ?? false;
    if (d !== void 0) {
      this.width = d;
    }
    if (c !== void 0) {
      this.height = c;
    }
  }
  get anchor() {
    return this._anchor;
  }
  set anchor(e) {
    if (typeof e == "number") {
      this._anchor.set(e);
    } else {
      this._anchor.copyFrom(e);
    }
  }
  set text(text) {
    text = text.toString();
    if (this._text !== text) {
      this._text = text;
      this.onViewUpdate();
    }
  }
  get text() {
    return this._text;
  }
  set resolution(resolution) {
    this._autoResolution = resolution === null;
    this._resolution = resolution;
    this.onViewUpdate();
  }
  get resolution() {
    return this._resolution;
  }
  get style() {
    return this._style;
  }
  set style(style) {
    if (!style) {
      style = {};
    }
    this._style?.off("update", this.onViewUpdate, this);
    if (style instanceof this._styleClass) {
      this._style = style;
    } else {
      this._style = new this._styleClass(style);
    }
    this._style.on("update", this.onViewUpdate, this);
    this.onViewUpdate();
  }
  get width() {
    return Math.abs(this.scale.x) * this.bounds.width;
  }
  set width(e) {
    this._setWidth(e, this.bounds.width);
  }
  get height() {
    return Math.abs(this.scale.y) * this.bounds.height;
  }
  set height(e) {
    this._setHeight(e, this.bounds.height);
  }
  getSize(e) {
    if (!e) {
      e = {};
    }
    e.width = Math.abs(this.scale.x) * this.bounds.width;
    e.height = Math.abs(this.scale.y) * this.bounds.height;
    return e;
  }
  setSize(e, t) {
    if (typeof e == "object") {
      t = e.height ?? e.width;
      e = e.width;
    } else {
      t ?? (t = e);
    }
    if (e !== void 0) {
      this._setWidth(e, this.bounds.width);
    }
    if (t !== void 0) {
      this._setHeight(t, this.bounds.height);
    }
  }
  containsPoint(e) {
    let width = this.bounds.width;
    let height = this.bounds.height;
    let a = -width * this.anchor.x;
    let s = 0;
    return e.x >= a && e.x <= a + width && ((s = -height * this.anchor.y), e.y >= s && e.y <= s + height);
  }
  onViewUpdate() {
    if (!this.didViewUpdate) {
      this._didTextUpdate = true;
    }
    super.onViewUpdate();
  }
  destroy(e = false) {
    this._style?.off("update", this.onViewUpdate, this);
    super.destroy(e);
    this.owner = null;
    this._bounds = null;
    this._anchor = null;
    if (typeof e == "boolean" ? e : e?.style) {
      this._style.destroy(e);
    }
    this._style = null;
    this._text = null;
  }
  get styleKey() {
    return `${this._text}:${this._style.styleKey}:${this._resolution}`;
  }
};
