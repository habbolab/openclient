var AvatarView = class extends FlashSprite {
  constructor(context) {
    super();
    this._context = context;
    this.init();
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
  }
  static {
    __name(this, "AvatarView");
  }
  _titleField = null;
  _saveButton = null;
  _cancelButton = null;
  _initialized = false;
  _accounts = [];
  _spaceBetweenImages = 10;
  _baseUrl = "";
  _infoContainer = null;
  _descriptionField = null;
  _avatarName = null;
  _selectedAvatarIndex = 0;
  _avatarImages = [];
  _avatarHalo = null;
  _avatarGlow = null;
  set baseUrl(baseUrl) {
    this._baseUrl = baseUrl;
  }
  dispose() {
    this._saveButton?.dispose();
    this._cancelButton?.dispose();
  }
  init() {
    this._selectedAvatarIndex = 0;
    if (this._initialized) return;
    this._initialized = true;
    this._infoContainer = new FlashSprite();
    this.addChild(this._infoContainer);
    let balloon = LoaderUI.createBalloon(640, 100, 0, false, 995918, "none");
    this._infoContainer.addChild(balloon);
    this._infoContainer.y = 180;
    this._descriptionField = LoaderUI.createTextField("", 18, LoaderUI.HITCH_TEXT_BODY_COLOUR, false);
    this._avatarName = LoaderUI.createTextField("", 20, 16777215, false, true, false, false);
    this._avatarName.width = 260;
    this._avatarName.x = 50;
    this._descriptionField.x = 50;
    this._descriptionField.width = 260;
    this._infoContainer.addChild(this._descriptionField);
    this._infoContainer.addChild(this._avatarName);
    LoaderUI.lineUpVertically(balloon, 15 - balloon.height, this._avatarName, 20, this._descriptionField);
    this._avatarGlow = new Bitmap(getAirAssetBitmap("avatar_glow_png"));
    this._avatarGlow.blendMode = BlendMode.ADD;
    this._avatarGlow.visible = false;
    this._avatarHalo = new Bitmap(getAirAssetBitmap("avatar_halo_png"));
    this._avatarHalo.blendMode = BlendMode.OVERLAY;
    this._avatarHalo.visible = false;
    this.addTitleField();
    this.addChild(this._avatarHalo);
    this.addChild(this._avatarGlow);
    this.addButtons();
  }
  populateAvatars(accounts) {
    this._avatarImages = [];
    this._accounts = accounts;
    for (let i = 0; i < accounts.length; i++) {
      let account = accounts[i];
      if (i > 6) break;
      let flashSprite = new FlashSprite();
      let bitmap = new Bitmap(getAirAssetBitmap("placeholder_avatar_png"));
      flashSprite.addChild(bitmap);
      this._avatarImages.push(flashSprite);
      this.addChild(flashSprite);
      flashSprite.name = String(i);
      flashSprite.addEventListener(FlashMouseEvent.CLICK, this.onAvatarClick);
      flashSprite.x = (i + 1) * this._spaceBetweenImages + i * 100;
      flashSprite.y = 50;
      this.loadAvatarImage(flashSprite, bitmap, account);
    }
    if (accounts.length > 0) {
      this.updateDescription();
      this._selectedAvatarIndex = 0;
      if (this._saveButton != null) {
        this._saveButton.active = true;
      }
      if (this._avatarGlow != null) {
        this._avatarGlow.visible = true;
      }
      if (this._avatarHalo != null) {
        this._avatarHalo.visible = true;
      }
      this.hilightAvatar(this._avatarImages[this._selectedAvatarIndex]);
    } else {
      if (this._saveButton != null) {
        this._saveButton.active = false;
      }
    }
  }
  async loadAvatarImage(sprite, placeholder, account) {
    try {
      let bitmapDataFromUrl = await ImageLoader.loadBitmapDataFromUrl(this.getAvatarUrl(account));
      if (bitmapDataFromUrl == null) return;
      if (sprite.contains(placeholder)) {
        sprite.removeChild(placeholder);
      }
      sprite.addChild(new Bitmap(bitmapDataFromUrl));
      if (this._avatarGlow != null) {
        this._avatarGlow.visible = true;
      }
      if (this._avatarHalo != null) {
        this._avatarHalo.visible = true;
      }
      this.hilightAvatar(this._avatarImages[this._selectedAvatarIndex]);
    } catch (error) {
      this.onAvatarImageError(
        new FlashErrorEvent(
          FlashErrorEvent.ERROR,
          false,
          false,
          error instanceof Error ? error.message : String(error),
        ),
      );
    }
  }
  addTitleField() {
    if (this._titleField == null) {
      this._titleField = LoaderUI.createTextField(
        "${connection.login.account.choose}",
        40,
        LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
        false,
        true,
        false,
        false,
        TextFormatAlign.LEFT,
      );
      this._titleField.x = 0;
      this._titleField.y = 0;
      this._titleField.width = 500;
      this._titleField.multiline = false;
      this._titleField.thickness = 50;
      this.addChild(this._titleField);
    }
  }
  addButtons() {
    this._cancelButton = new ColouredButton(
      ColouredButton.BUTTON_RED,
      "${generic.cancel}",
      new FlashRectangle(0, 300, 0, 40),
      true,
      this.onCancel,
      14211288,
    );
    this.addChild(this._cancelButton);
    this._saveButton = new ColouredButton(
      ColouredButton.BUTTON_GREEN,
      "${connection.login.play}",
      new FlashRectangle(0, 300, 0, 40),
      true,
      this.onChooseAvatar,
      14211288,
    );
    this._saveButton.active = false;
    this.addChild(this._saveButton);
  }
  onAvatarImageError(event) {}
  updateDescription() {
    if (this._accounts.length === 0 || this._avatarName == null || this._descriptionField == null) return;
    let account = this._accounts[this._selectedAvatarIndex];
    if (account != null) {
      this._avatarName.text = account.name;
      this._descriptionField.text = account.motto;
    }
  }
  hilightAvatar(displayObject) {
    if (this._avatarGlow == null || this._avatarHalo == null) return;
    let centerX = displayObject.x + displayObject.width / 2;
    let centerY = displayObject.y + displayObject.height / 2;
    this._avatarGlow.x = centerX - this._avatarGlow.width / 2;
    this._avatarGlow.y = centerY - this._avatarGlow.height / 2 + 15;
    this._avatarHalo.x = centerX - this._avatarHalo.width / 2;
    this._avatarHalo.y = centerY + this._avatarHalo.height - 40;
  }
  getAvatarUrl(avatarData) {
    let url = `${this._baseUrl}/habbo-imaging/avatarimage?user=${avatarData.name}`;
    if (this._baseUrl.includes("local") || this._baseUrl.includes("127.0.0.1")) {
      url = `https://www.habbo.com/habbo-imaging/avatarimage?size=m&figure=${avatarData.figure}&direction=2`;
    }
    return url;
  }
  onAvatarClick = __name((event) => {
    let currentTarget = event.currentTarget;
    this._selectedAvatarIndex = Number.parseInt(currentTarget?.name ?? "0", 10) || 0;
    this.updateDescription();
    this.hilightAvatar(this._avatarImages[this._selectedAvatarIndex]);
    if (this._saveButton != null) {
      this._saveButton.active = true;
    }
  }, "onAvatarClick");
  onCancel = __name((event) => {
    this._context.showScreen(LoginFlow.SCREEN_LOGIN);
  }, "onCancel");
  onChooseAvatar = __name((event) => {
    let account = this._accounts[this._selectedAvatarIndex];
    if (account != null) {
      this._context.loginWithAvatar(account);
    }
  }, "onChooseAvatar");
  onAddedToStage = __name((event) => {
    let timer = new Timer(20, 1);
    timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAlignElements);
    timer.start();
  }, "onAddedToStage");
  onAlignElements = __name((event) => {
    if (!(this._saveButton == null || this._cancelButton == null || this._infoContainer == null)) {
      LoaderUI.lineUpVerticallyRevers(this._saveButton, 20, this._infoContainer);
      LoaderUI.alignAnchors(this._infoContainer, 0, LoaderUI.ANCHOR_RIGHT, this._saveButton);
      LoaderUI.lineUpHorizontallyRevers(this._saveButton, 20, this._cancelButton);
    }
  }, "onAlignElements");
};
