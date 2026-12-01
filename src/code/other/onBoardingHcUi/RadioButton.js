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
  constructor(e, t, r = 1, a = null, s = null, o = 0) {
    super();
    this._caption = e;
    this._group = t;
    this._style = r;
    this.mouseChildren = false;
    this.buttonMode = true;
    this._unselectedFontColor = o;
    let d = r === LoaderUI.STYLE_HITCH;
    switch (
      ((this._captionElement = LoaderUI.createTextField(
        this._caption,
        20,
        r === LoaderUI.STYLE_HITCH ? 15201722 : 0,
        true,
        false,
        false,
        d,
      )),
      (this._captionElement.alpha = r === LoaderUI.STYLE_HITCH ? 0.7 : 1),
      r === LoaderUI.STYLE_ILLUMINA && LoaderUI.addEtching(this._captionElement),
      r)
    ) {
      case LoaderUI.STYLE_HITCH:
        this._skinOn = a ?? getLoaderUiBitmapData("radio_button_on_hitch_png");
        this._skinOff = s ?? getLoaderUiBitmapData("radio_button_off_hitch_png");
        break;
      case LoaderUI.STYLE_ILLUMINA:
      default:
        this._skinOn = a ?? getLoaderUiBitmapData("radio_button_on_png");
        this._skinOff = s ?? getLoaderUiBitmapData("radio_button_off_png");
        break;
    }
    this._radioMark = new Bitmap(this._skinOff);
    this.addChild(this._radioMark);
    this._radioMark.y = Math.trunc((this._captionElement.height - this._radioMark.height) / 2);
    this._radioMark.alpha = r === LoaderUI.STYLE_HITCH ? 0.8 : 1;
    this.addChild(this._captionElement);
    this._captionElement.x = this._radioMark.width + 6;
    if (this._group != null && !this._group.buttons.includes(this)) {
      this._group.buttons.push(this);
    }
    this.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
  }
  onMouseDown = __name((e) => {
    this.addEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
  }, "onMouseDown");
  onMouseUp = __name((e) => {
    e.stopImmediatePropagation();
    this.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
    this.selected = true;
  }, "onMouseUp");
  get group() {
    return this._group;
  }
  set group(e) {
    if (this._group !== e) {
      if (this._group != null) {
        let t = this._group.buttons.indexOf(this);
        if (t >= 0) {
          this._group.buttons.splice(t, 1);
        }
      }
      this._group = e;
      this.selected = false;
    }
  }
  setUnselectedFontColor(e) {
    this._unselectedFontColor = e;
  }
  get selected() {
    return this._selected;
  }
  set selected(e) {
    if (this._selected !== e) {
      this._selected = e;
      if (this._selected && this._group != null) {
        for (let t of this._group.buttons)
          if (t !== this) {
            t.selected = false;
            if (this._unselectedFontColor !== 0) {
              t._captionElement.textColor = this._unselectedFontColor;
              t._captionElement.alpha = 0.6;
            }
          } else {
            t._captionElement.textColor = this._style === LoaderUI.STYLE_HITCH ? 15201722 : 0;
            t._captionElement.alpha = 0.7;
          }
        this._group.performSelectedAction();
      }
      this._radioMark.bitmapData = this._selected ? this._skinOn : this._skinOff;
    }
  }
};
