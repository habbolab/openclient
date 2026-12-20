var Button = class extends LocalizedSprite {
  static {
    __name(this, "Button");
  }
  _caption;
  _localizedText;
  _rectangle;
  _fitWidthToText;
  _centred = false;
  _action;
  _glowColour;
  _background = null;
  _defaultBackground = null;
  _editingBackground = null;
  _pressedBackground = null;
  _inactiveBackground = null;
  _rolloverBackground = null;
  _captionElement = null;
  _pressed = false;
  _hover = false;
  _active = false;
  _selected = false;
  _currentlyEditing = false;
  _alignRight = false;
  _icon;
  constructor(caption, rectangle, fitWidthToText, action, glowColour = 16777215) {
    super();
    this.removeOldLocalization(caption);
    this._caption = caption;
    this._localizedText = caption;
    this.checkLocalization(this._caption);
    this._rectangle = rectangle;
    this._fitWidthToText = fitWidthToText;
    this._action = action;
    this._glowColour = glowColour;
    this._icon = this.icon;
    this.active = true;
    this.mouseChildren = false;
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  get centred() {
    return this._centred;
  }
  set centred(centred) {
    this._centred = centred;
  }
  set x(x) {
    super.x = x;
    this._rectangle.x = x;
  }
  get x() {
    return super.x;
  }
  set y(y) {
    super.y = y;
    this._rectangle.y = y;
  }
  get y() {
    return super.y;
  }
  get active() {
    return this._active;
  }
  set active(active) {
    this._active = active;
    this.buttonMode = this._active;
    this.refresh();
  }
  unselect() {
    this._currentlyEditing = false;
    this._selected = false;
    this.refresh();
  }
  currentlyEditing() {
    this._currentlyEditing = true;
    this.refresh();
  }
  select() {
    this._selected = true;
    this.refresh();
  }
  set alignRight(alignRight) {
    this._alignRight = alignRight;
  }
  onAddedToStage = __name((event = null) => {
    for (
      this.x = this._rectangle.x,
        this.y = this._rectangle.y,
        this._caption !== "" &&
          ((this._captionElement = LoaderUI.createTextField(
            this._localizedText,
            18,
            this.textColour,
            true,
            false,
            false,
            this.italic,
            TextFormatAlign.LEFT,
            false,
            this.underline,
          )),
          this.etching && LoaderUI.addEtching(this._captionElement),
          this._fitWidthToText && (this._rectangle.width = this._captionElement.textWidth + this.padding)),
        this._defaultBackground = this.defaultBackground,
        this._defaultBackground.width = this._rectangle.width,
        this._defaultBackground.height = this._rectangle.height,
        this._editingBackground = this.currentlyActive,
        this._editingBackground.width = this._rectangle.width,
        this._editingBackground.height = this._rectangle.height,
        this._pressedBackground = this.pressedBackground,
        this._pressedBackground.width = this._rectangle.width,
        this._pressedBackground.height = this._rectangle.height,
        this._inactiveBackground = this.inactiveBackground,
        this._inactiveBackground.width = this._rectangle.width,
        this._inactiveBackground.height = this._rectangle.height,
        this._rolloverBackground = this.rolloverBackground,
        this._rolloverBackground != null &&
          ((this._rolloverBackground.width = this._rectangle.width),
          (this._rolloverBackground.height = this._rectangle.height));
      this.numChildren > 0;
    )
      this.removeChildAt(0);
    this._background = new FlashSprite();
    this._background.addChild(this._defaultBackground);
    this._background.addChild(this._pressedBackground);
    this._background.addChild(this._inactiveBackground);
    this._background.addChild(this._editingBackground);
    if (this._rolloverBackground != null) {
      this._background.addChild(this._rolloverBackground);
    }
    this.addChild(this._background);
    if (this._captionElement != null) {
      this.addChild(this._captionElement);
      this._captionElement.x = (this._rectangle.width - this._captionElement.textWidth) / 2 - 2;
      this._captionElement.y = (this._rectangle.height - this._captionElement.textHeight) / 2 - 2;
    }
    if (this.icon != null) {
      this._background.addChild(this.icon);
      this.icon.x = 10;
      if (this._icon != null) {
        this._icon.y = (this._background.height - this.icon.height) / 2;
      }
    }
    this.refresh();
    this.width = this._rectangle.width;
    this.height = this._rectangle.height;
    if (this.centred && this.parent != null) {
      this.x = Math.trunc((this.parent.width - this.width) / 2);
    }
    if (this._alignRight && this.parent != null) {
      this.x = this.parent.width - this.width;
    }
    this.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this.addEventListener(FlashMouseEvent.MOUSE_OVER, this.onMouseOver);
    this.addEventListener(FlashMouseEvent.MOUSE_OUT, this.onMouseOut);
  }, "onAddedToStage");
  handleRemovedFromStage = __name((event) => {
    this.stage?.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
    this.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
    this.removeEventListener(FlashMouseEvent.MOUSE_OVER, this.onMouseOver);
    this.removeEventListener(FlashMouseEvent.MOUSE_OUT, this.onMouseOut);
  }, "handleRemovedFromStage");
  onMouseOut = __name((event) => {
    this._hover = false;
    this.refresh();
  }, "onMouseOut");
  onMouseOver = __name((event) => {
    if (this._active) {
      this._hover = true;
      this.refresh();
    }
  }, "onMouseOver");
  onMouseDown = __name((event) => {
    if (this._active) {
      this.stage?.addEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
      this.addEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
      this._pressed = true;
      this.refresh();
    }
  }, "onMouseDown");
  onMouseUp = __name((event) => {
    event.stopImmediatePropagation();
    this.stage?.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
    this.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
    this._pressed = false;
    this.refresh();
    this._action(this);
  }, "onMouseUp");
  onStageMouseUp = __name((event) => {
    this.stage?.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
    this.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
    this._pressed = false;
    this.refresh();
  }, "onStageMouseUp");
  refresh() {
    if (
      this._background == null ||
      this._defaultBackground == null ||
      this._pressedBackground == null ||
      this._inactiveBackground == null ||
      this._editingBackground == null
    )
      return;
    let state = this._active ? ((this._pressed && this._hover) || this._selected ? 2 : 1) : 3;
    if (this._currentlyEditing) {
      state = 4;
    }
    this._defaultBackground.visible = state === 1 && (this._rolloverBackground == null || !this._hover);
    this._pressedBackground.visible = state === 2;
    this._inactiveBackground.visible = state === 3;
    this._editingBackground.visible = state === 4;
    if (this._rolloverBackground != null) {
      this._rolloverBackground.visible = state === 1 && this._hover;
      this.filters = [];
    } else {
      this.filters = this._hover ? [new GlowFilter(this._glowColour, 0.7, 10, 10)] : [];
    }
    if (this._captionElement != null) {
      this._captionElement.textColor = this._active ? this.textColour : 10066329;
    }
  }
  get defaultBackground() {
    return LoaderUI.createScale9GridShapeFromImage(getLoaderUiBitmapData("button_png"), new FlashRectangle(5, 5, 1, 2));
  }
  get pressedBackground() {
    return LoaderUI.createScale9GridShapeFromImage(
      getLoaderUiBitmapData("button_pressed_png"),
      new FlashRectangle(6, 10, 1, 3),
    );
  }
  get inactiveBackground() {
    return LoaderUI.createScale9GridShapeFromImage(
      getLoaderUiBitmapData("button_inactive_png"),
      new FlashRectangle(5, 6, 1, 2),
    );
  }
  get currentlyActive() {
    return LoaderUI.createScale9GridShapeFromImage(getLoaderUiBitmapData("button_png"), new FlashRectangle(5, 6, 1, 2));
  }
  get rolloverBackground() {
    return null;
  }
  get icon() {
    return this._icon;
  }
  get etching() {
    return true;
  }
  get padding() {
    return 24;
  }
  get textColour() {
    return 0;
  }
  get italic() {
    return false;
  }
  get underline() {
    return false;
  }
  get label() {
    return this._caption;
  }
  get localizedText() {
    return this._localizedText;
  }
  set localizedText(localizedText) {
    this._localizedText = localizedText;
    if (this._captionElement != null) {
      this._captionElement.text = localizedText;
      this.onAddedToStage();
    }
  }
  getLocalizationKey() {
    return this.label;
  }
  setLocalizedText(localizedText) {
    this.localizedText = localizedText;
  }
};
