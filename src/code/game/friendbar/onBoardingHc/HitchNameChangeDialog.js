var HitchNameChangeDialog = class extends NameChangeDialog {
  static {
    __name(this, "HitchNameChangeDialog");
  }
  constructor(onBoardingHcFlow, sprite, dialogWidth) {
    super(onBoardingHcFlow, sprite, dialogWidth);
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
    let inputWidth = 330;
    let flashSprite = new FlashSprite();
    this._inputFieldBackground = NineSplitSprite.INPUT_FIELD_HITCH.render(inputWidth, 31);
    flashSprite.addChild(this._inputFieldBackground);
    this._dialogFrame.addChild(flashSprite);
    let textField = LoaderUI.createTextField(
      this._context?.getLocalization("onboarding.characters.tip", "TIP: There are tons of Habbos created every day") ??
        "",
      18,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
    );
    let creativeTipField = LoaderUI.createTextField(
      this._context?.getLocalization(
        "onboarding.creative.tip",
        "be creative! You can also use these special characters",
      ) ?? "",
      18,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
    );
    textField.width = inputWidth - 32;
    creativeTipField.width = inputWidth - 32;
    this._errorContainer = new FlashSprite();
    let balloon = LoaderUI.createBalloon(295, 230, 45, false, 995918, "down");
    balloon.y = 90;
    this._errorContainer.addChild(balloon);
    this._errorContainer.addChild(textField);
    this._errorContainer.addChild(creativeTipField);
    textField.x = 16;
    textField.y = balloon.y + (balloon.height - (textField.height + creativeTipField.height)) / 2;
    textField.width = 250;
    creativeTipField.x = 16;
    creativeTipField.y = textField.y + textField.height + 20;
    creativeTipField.width = 250;
    this._errorContainer.visible = false;
    this._dialogFrame.addChild(this._errorContainer);
    this._inputDefaultString = this._context?.getLocalization("name", "Enter name here") ?? "Enter name here";
    this._inputField = LoaderUI.createTextField(this._inputDefaultString, 18, 6710886, true, false, true);
    this._inputField.autoSize = TextFieldAutoSize.NONE;
    this._dialogFrame.addChild(this._inputField);
    this._inputField.x = flashSprite.x + 16;
    this._inputField.y = flashSprite.y + Math.trunc((flashSprite.height - this._inputField.height) / 2);
    this._inputField.width = flashSprite.width - 30;
    this._inputField.addEventListener(FlashEvent.CHANGE, this.onInputChange);
    this._nameOkIcon = createOnboardingBitmap("icon_name_ok_png");
    this._dialogFrame.addChild(this._nameOkIcon);
    this._nameOkIcon.y = flashSprite.y + Math.trunc((flashSprite.height - this._nameOkIcon.height) / 2);
    this._nameOkIcon.x = flashSprite.x + flashSprite.width - this._nameOkIcon.width - 7;
    this._nameAlertIcon = createOnboardingBitmap("icon_name_alert_png");
    this._dialogFrame.addChild(this._nameAlertIcon);
    this._nameAlertIcon.x = this._nameOkIcon.x;
    this._nameAlertIcon.y = this._nameOkIcon.y;
    this.nameIsCorrect = false;
    this._waitIndicator = new WaitIndicator(this._style);
    this._dialogFrame.addChild(this._waitIndicator);
    this._waitIndicator.y = flashSprite.y + Math.trunc(flashSprite.height / 2) + 2;
    this._waitIndicator.x = flashSprite.x + flashSprite.width - Math.trunc(this._nameOkIcon.width / 2) - 7;
    this._waitIndicator.visible = false;
    flashSprite.addEventListener(FlashMouseEvent.CLICK, this.onInputBackgroundClicked);
    this._dialogFrame.y = -50;
  }
};
