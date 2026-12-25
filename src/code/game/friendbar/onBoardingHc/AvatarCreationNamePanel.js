var AvatarCreationNamePanel = class extends FlashSprite {
  static {
    __name(this, "AvatarCreationNamePanel");
  }
  _input = LoaderUI.createTextField("", 18, 3355443, true, false, true);
  _statusField = LoaderUI.createTextField("", 13, 16755364, true, true);
  _cancelCreationButton;
  _profileToggle = new FlashSprite();
  _isProfileChecked = false;
  constructor(flow, callbacks) {
    super();
    let nameBox = new FlashSprite();
    nameBox.x = 650;
    nameBox.y = 42;
    this.addChild(nameBox);
    nameBox.addChild(NineSplitSprite.INPUT_FIELD_HITCH.render(330, 31));
    this._input.autoSize = TextFieldAutoSize.NONE;
    this._input.width = 300;
    this._input.height = 26;
    this._input.x = 14;
    this._input.y = 3;
    nameBox.addChild(this._input);
    let namePlaceholder = LoaderUI.createTextField(flow.getLocalization("name", "Enter name here"), 18, 6710886, true);
    namePlaceholder.mouseEnabled = false;
    namePlaceholder.x = this._input.x;
    namePlaceholder.y = this._input.y;
    nameBox.addChild(namePlaceholder);
    nameBox.addEventListener(FlashMouseEvent.CLICK, () => {
      if (this.stage && this._input.type === TextFieldType.INPUT) {
        this.stage.focus = this._input;
      }
    });
    this._input.addEventListener(FlashFocusEvent.FOCUS_IN, () => {
      namePlaceholder.visible = false;
    });
    this._input.addEventListener(FlashFocusEvent.FOCUS_OUT, () => {
      namePlaceholder.visible = this.nameText === "";
    });
    this._input.addEventListener(FlashEvent.CHANGE, () => {
      namePlaceholder.visible = false;
      callbacks.nameChanged();
    });
    this._statusField.x = nameBox.x;
    this._statusField.y = nameBox.y + 32;
    this._statusField.width = 340;
    this._statusField.mouseEnabled = false;
    this.addChild(this._statusField);
    this._profileToggle.x = 40;
    this._profileToggle.y = 400;
    this._profileToggle.buttonMode = true;
    this._profileToggle.mouseChildren = false;
    let profileLabel = LoaderUI.createTextField(
      flow.getLocalization("login.create_avatar.public_profile", "Make my profile public"),
      16,
      LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
    );
    profileLabel.x = 26;
    this._profileToggle.addChild(profileLabel);
    this.drawProfileToggle();
    this._profileToggle.addEventListener(FlashMouseEvent.CLICK, () => {
      this._isProfileChecked = !this._isProfileChecked;
      this.drawProfileToggle();
    });
    this.addChild(this._profileToggle);
    this._cancelCreationButton = new ColouredButton(
      ColouredButton.BUTTON_RED,
      flow.getLocalization("generic.cancel", "Cancel"),
      new FlashRectangle(40, 435, 0, 40),
      true,
      () => {
        requestAnimationFrame(() => {
          if (this.stage != null) {
            callbacks.cancel();
          }
        });
      },
    );
    this.addChild(this._cancelCreationButton);
  }
  get nameText() {
    return this._input.text;
  }
  get isProfilePublic() {
    return this._isProfileChecked;
  }
  releaseFocus() {
    let stage = this.stage;
    if (stage?.focus === this._input) {
      stage.focus = null;
    }
  }
  update(message, isError, isLocked) {
    this._statusField.textColor = isError ? 16755364 : LoaderUI.HITCH_TEXT_BODY_COLOUR;
    this._statusField.text = message;
    this._input.type = isLocked ? TextFieldType.DYNAMIC : TextFieldType.INPUT;
    this._profileToggle.mouseEnabled = !isLocked;
    this._cancelCreationButton.active = !isLocked;
  }
  drawProfileToggle() {
    let graphics = this._profileToggle.graphics;
    graphics.clear();
    graphics.lineStyle(2, 8959698);
    graphics.beginFill(1063251);
    graphics.drawRect(1, 2, 18, 18);
    graphics.endFill();
    if (this._isProfileChecked) {
      graphics.beginFill(13694207);
      graphics.drawRect(5, 6, 10, 10);
      graphics.endFill();
    }
  }
};
