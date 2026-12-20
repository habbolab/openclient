var AbstractText = class extends ViewContainer {
  static {
    __name(this, "AbstractText");
  }
  constructor(options, styleClass) {
    let { text, resolution, style, anchor, width, height, roundPixels, ...rest } = options;
    super({ ...rest });
    this.batched = true;
    this._resolution = null;
    this._autoResolution = true;
    this._didTextUpdate = true;
    this._styleClass = styleClass;
    this.text = text ?? "";
    this.style = style;
    this.resolution = resolution ?? null;
    this.allowChildren = false;
    this._anchor = new ObservablePoint({
      _onUpdate: __name(() => {
        this.onViewUpdate();
      }, "_onUpdate"),
    });
    if (anchor) {
      this.anchor = anchor;
    }
    this.roundPixels = roundPixels ?? false;
    if (width !== void 0) {
      this.width = width;
    }
    if (height !== void 0) {
      this.height = height;
    }
  }
  get anchor() {
    return this._anchor;
  }
  set anchor(anchor) {
    if (typeof anchor == "number") {
      this._anchor.set(anchor);
    } else {
      this._anchor.copyFrom(anchor);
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
  set width(width) {
    this._setWidth(width, this.bounds.width);
  }
  get height() {
    return Math.abs(this.scale.y) * this.bounds.height;
  }
  set height(height) {
    this._setHeight(height, this.bounds.height);
  }
  getSize(size) {
    if (!size) {
      size = {};
    }
    size.width = Math.abs(this.scale.x) * this.bounds.width;
    size.height = Math.abs(this.scale.y) * this.bounds.height;
    return size;
  }
  setSize(widthOrSize, height) {
    if (typeof widthOrSize == "object") {
      height = widthOrSize.height ?? widthOrSize.width;
      widthOrSize = widthOrSize.width;
    } else {
      height ?? (height = widthOrSize);
    }
    if (widthOrSize !== void 0) {
      this._setWidth(widthOrSize, this.bounds.width);
    }
    if (height !== void 0) {
      this._setHeight(height, this.bounds.height);
    }
  }
  containsPoint(point) {
    let width = this.bounds.width;
    let height = this.bounds.height;
    let left = -width * this.anchor.x;
    let top = 0;
    return (
      point.x >= left &&
      point.x <= left + width &&
      ((top = -height * this.anchor.y), point.y >= top && point.y <= top + height)
    );
  }
  onViewUpdate() {
    if (!this.didViewUpdate) {
      this._didTextUpdate = true;
    }
    super.onViewUpdate();
  }
  destroy(options = false) {
    this._style?.off("update", this.onViewUpdate, this);
    super.destroy(options);
    this.owner = null;
    this._bounds = null;
    this._anchor = null;
    if (typeof options == "boolean" ? options : options?.style) {
      this._style.destroy(options);
    }
    this._style = null;
    this._text = null;
  }
  get styleKey() {
    return `${this._text}:${this._style.styleKey}:${this._resolution}`;
  }
};
