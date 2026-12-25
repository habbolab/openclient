var _if1553e77ef1a65 = class extends FlashSprite {
  static {
    __name(this, "_if1553e77ef1a65");
  }
  _input = LoaderUI.createTextField("", 18, 3355443, true, false, true);
  _re57493b19a44ad = LoaderUI.createTextField("", 13, 16755364, true, true);
  _r22a31faa927cfb;
  _r73990e42659d13 = new FlashSprite();
  _r217a27dd52949d = false;
  constructor(e, t) {
    super();
    let flashSprite = new FlashSprite();
    flashSprite.x = 650;
    flashSprite.y = 42;
    this.addChild(flashSprite);
    flashSprite.addChild(NineSplitSprite.INPUT_FIELD_HITCH.render(330, 31));
    this._input.autoSize = TextFieldAutoSize.NONE;
    this._input.width = 300;
    this._input.height = 26;
    this._input.x = 14;
    this._input.y = 3;
    flashSprite.addChild(this._input);
    let textField = LoaderUI.createTextField(e.getLocalization("name", "Enter name here"), 18, 6710886, true);
    textField.mouseEnabled = false;
    textField.x = this._input.x;
    textField.y = this._input.y;
    flashSprite.addChild(textField);
    flashSprite.addEventListener(FlashMouseEvent.CLICK, () => {
      if (this.stage && this._input.type === TextFieldType.INPUT) {
        this.stage.focus = this._input;
      }
    });
    this._input.addEventListener(FlashFocusEvent.FOCUS_IN, () => {
      textField.visible = false;
    });
    this._input.addEventListener(FlashFocusEvent.FOCUS_OUT, () => {
      textField.visible = this.nameText === "";
    });
    this._input.addEventListener(FlashEvent.CHANGE, () => {
      textField.visible = false;
      t.nameChanged();
    });
    this._re57493b19a44ad.x = flashSprite.x;
    this._re57493b19a44ad.y = flashSprite.y + 32;
    this._re57493b19a44ad.width = 340;
    this._re57493b19a44ad.mouseEnabled = false;
    this.addChild(this._re57493b19a44ad);
    this._r73990e42659d13.x = 40;
    this._r73990e42659d13.y = 400;
    this._r73990e42659d13.buttonMode = true;
    this._r73990e42659d13.mouseChildren = false;
    let textField2 = LoaderUI.createTextField(
      e.getLocalization("login.create_avatar.public_profile", "Make my profile public"),
      16,
      LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
    );
    textField2.x = 26;
    this._r73990e42659d13.addChild(textField2);
    this._rd0d774e2d4f619();
    this._r73990e42659d13.addEventListener(FlashMouseEvent.CLICK, () => {
      this._r217a27dd52949d = !this._r217a27dd52949d;
      this._rd0d774e2d4f619();
    });
    this.addChild(this._r73990e42659d13);
    this._r22a31faa927cfb = new ColouredButton(
      ColouredButton.BUTTON_RED,
      e.getLocalization("generic.cancel", "Cancel"),
      new FlashRectangle(40, 435, 0, 40),
      true,
      () => {
        requestAnimationFrame(() => {
          if (this.stage != null) {
            t.cancel();
          }
        });
      },
    );
    this.addChild(this._r22a31faa927cfb);
  }
  get nameText() {
    return this._input.text;
  }
  get _re35bed05050ac3() {
    return this._r217a27dd52949d;
  }
  _rf09237a91d348c() {
    let stage = this.stage;
    if (stage?.focus === this._input) {
      stage.focus = null;
    }
  }
  update(e, t, r) {
    this._re57493b19a44ad.textColor = t ? 16755364 : LoaderUI.HITCH_TEXT_BODY_COLOUR;
    this._re57493b19a44ad.text = e;
    this._input.type = r ? TextFieldType.DYNAMIC : TextFieldType.INPUT;
    this._r73990e42659d13.mouseEnabled = !r;
    this._r22a31faa927cfb.active = !r;
  }
  _rd0d774e2d4f619() {
    let graphics = this._r73990e42659d13.graphics;
    graphics.clear();
    graphics.lineStyle(2, 8959698);
    graphics.beginFill(1063251);
    graphics.drawRect(1, 2, 18, 18);
    graphics.endFill();
    if (this._r217a27dd52949d) {
      graphics.beginFill(13694207);
      graphics.drawRect(5, 6, 10, 10);
      graphics.endFill();
    }
  }
};
