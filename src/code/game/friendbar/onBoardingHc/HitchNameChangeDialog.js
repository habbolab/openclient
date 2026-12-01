var HitchNameChangeDialog = class extends NameChangeDialog {
  static {
    __name(this, "HitchNameChangeDialog");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  init() {
    this._style = LoaderUI.STYLE_HITCH;
    this._dialogFrame = LoaderUI.createFrame(
      "",
      "",
      new FlashRectangle(-(this._dialogWidth / 2), 0, this._dialogWidth, 1),
      this._style,
    );
    this._container?.addChild(this._dialogFrame);
    let e = 330;
    let t = new FlashSprite();
    this._inputFieldBackground = NineSplitSprite.INPUT_FIELD_HITCH.render(e, 31);
    t.addChild(this._inputFieldBackground);
    this._dialogFrame.addChild(t);
    let r = LoaderUI.createTextField(
      this._context?.getLocalization("onboarding.characters.tip", "TIP: There are tons of Habbos created every day") ??
        "",
      18,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
    );
    let a = LoaderUI.createTextField(
      this._context?.getLocalization(
        "onboarding.creative.tip",
        "be creative! You can also use these special characters",
      ) ?? "",
      18,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
    );
    r.width = e - 32;
    a.width = e - 32;
    this._errorContainer = new FlashSprite();
    let s = LoaderUI.createBalloon(295, 230, 45, false, 995918, "down");
    s.y = 90;
    this._errorContainer.addChild(s);
    this._errorContainer.addChild(r);
    this._errorContainer.addChild(a);
    r.x = 16;
    r.y = s.y + (s.height - (r.height + a.height)) / 2;
    r.width = 250;
    a.x = 16;
    a.y = r.y + r.height + 20;
    a.width = 250;
    this._errorContainer.visible = false;
    this._dialogFrame.addChild(this._errorContainer);
    this._inputDefaultString = this._context?.getLocalization("name", "Enter name here") ?? "Enter name here";
    this._inputField = LoaderUI.createTextField(this._inputDefaultString, 18, 6710886, true, false, true);
    this._dialogFrame.addChild(this._inputField);
    this._inputField.x = t.x + 16;
    this._inputField.y = t.y + Math.trunc((t.height - this._inputField.height) / 2);
    this._inputField.width = t.width - 30;
    this._inputField.addEventListener(FlashMouseEvent.CLICK, this.onInputClicked);
    this._inputField.addEventListener(FlashEvent.CHANGE, this.onInputChange);
    this._nameOkIcon = createOnboardingBitmap("icon_name_ok_png");
    this._dialogFrame.addChild(this._nameOkIcon);
    this._nameOkIcon.y = t.y + Math.trunc((t.height - this._nameOkIcon.height) / 2);
    this._nameOkIcon.x = t.x + t.width - this._nameOkIcon.width - 7;
    this._nameAlertIcon = createOnboardingBitmap("icon_name_alert_png");
    this._dialogFrame.addChild(this._nameAlertIcon);
    this._nameAlertIcon.x = this._nameOkIcon.x;
    this._nameAlertIcon.y = this._nameOkIcon.y;
    this.nameIsCorrect = false;
    this._waitIndicator = new WaitIndicator(this._style);
    this._dialogFrame.addChild(this._waitIndicator);
    this._waitIndicator.y = t.y + Math.trunc(t.height / 2) + 2;
    this._waitIndicator.x = t.x + t.width - Math.trunc(this._nameOkIcon.width / 2) - 7;
    this._waitIndicator.visible = false;
    t.addEventListener(FlashMouseEvent.CLICK, this.onInputBackgroundClicked);
    this._dialogFrame.y = -50;
  }
};
