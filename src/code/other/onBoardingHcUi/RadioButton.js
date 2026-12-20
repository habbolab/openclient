var RadioButton = class extends FlashSprite {
  static {
    __name(this, "RadioButton");
  }
  _caption;
  _group;
  _radioMark;
  _captionElement;
  _selected = false;
  _skinOn;
  _skinOff;
  _unselectedFontColor;
  _style;
  constructor(caption, group, style = 1, skinOn = null, skinOff = null, unselectedFontColor = 0) {
    super();
    this._caption = caption;
    this._group = group;
    this._style = style;
    this.mouseChildren = false;
    this.buttonMode = true;
    this._unselectedFontColor = unselectedFontColor;
    let isHitch = style === LoaderUI.STYLE_HITCH;
    switch (
      ((this._captionElement = LoaderUI.createTextField(
        this._caption,
        20,
        style === LoaderUI.STYLE_HITCH ? 15201722 : 0,
        true,
        false,
        false,
        isHitch,
      )),
      (this._captionElement.alpha = style === LoaderUI.STYLE_HITCH ? 0.7 : 1),
      style === LoaderUI.STYLE_ILLUMINA && LoaderUI.addEtching(this._captionElement),
      style)
    ) {
      case LoaderUI.STYLE_HITCH:
        this._skinOn = skinOn ?? getLoaderUiBitmapData("radio_button_on_hitch_png");
        this._skinOff = skinOff ?? getLoaderUiBitmapData("radio_button_off_hitch_png");
        break;
      case LoaderUI.STYLE_ILLUMINA:
      default:
        this._skinOn = skinOn ?? getLoaderUiBitmapData("radio_button_on_png");
        this._skinOff = skinOff ?? getLoaderUiBitmapData("radio_button_off_png");
        break;
    }
    this._radioMark = new Bitmap(this._skinOff);
    this.addChild(this._radioMark);
    this._radioMark.y = Math.trunc((this._captionElement.height - this._radioMark.height) / 2);
    this._radioMark.alpha = style === LoaderUI.STYLE_HITCH ? 0.8 : 1;
    this.addChild(this._captionElement);
    this._captionElement.x = this._radioMark.width + 6;
    if (this._group != null && !this._group.buttons.includes(this)) {
      this._group.buttons.push(this);
    }
    this.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
  }
  onMouseDown = __name((event) => {
    this.addEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
  }, "onMouseDown");
  onMouseUp = __name((event) => {
    event.stopImmediatePropagation();
    this.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
    this.selected = true;
  }, "onMouseUp");
  get group() {
    return this._group;
  }
  set group(group) {
    if (this._group !== group) {
      if (this._group != null) {
        let index = this._group.buttons.indexOf(this);
        if (index >= 0) {
          this._group.buttons.splice(index, 1);
        }
      }
      this._group = group;
      this.selected = false;
    }
  }
  setUnselectedFontColor(unselectedFontColor) {
    this._unselectedFontColor = unselectedFontColor;
  }
  get selected() {
    return this._selected;
  }
  set selected(selected) {
    if (this._selected !== selected) {
      this._selected = selected;
      if (this._selected && this._group != null) {
        for (let button of this._group.buttons)
          if (button !== this) {
            button.selected = false;
            if (this._unselectedFontColor !== 0) {
              button._captionElement.textColor = this._unselectedFontColor;
              button._captionElement.alpha = 0.6;
            }
          } else {
            button._captionElement.textColor = this._style === LoaderUI.STYLE_HITCH ? 15201722 : 0;
            button._captionElement.alpha = 0.7;
          }
        this._group.performSelectedAction();
      }
      this._radioMark.bitmapData = this._selected ? this._skinOn : this._skinOff;
    }
  }
};
