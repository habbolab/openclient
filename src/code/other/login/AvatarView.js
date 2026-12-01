var AvatarView = class extends FlashSprite {
  constructor(t) {
    super();
    this._context = t;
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
  set baseUrl(t) {
    this._baseUrl = t;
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
    let t = LoaderUI.createBalloon(640, 100, 0, false, 995918, "none");
    this._infoContainer.addChild(t);
    this._infoContainer.y = 180;
    this._descriptionField = LoaderUI.createTextField("", 18, LoaderUI.HITCH_TEXT_BODY_COLOUR, false);
    this._avatarName = LoaderUI.createTextField("", 20, 16777215, false, true, false, false);
    this._avatarName.width = 260;
    this._avatarName.x = 50;
    this._descriptionField.x = 50;
    this._descriptionField.width = 260;
    this._infoContainer.addChild(this._descriptionField);
    this._infoContainer.addChild(this._avatarName);
    LoaderUI.lineUpVertically(t, 15 - t.height, this._avatarName, 20, this._descriptionField);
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
  populateAvatars(t) {
    this._avatarImages = [];
    this._accounts = t;
    for (let r = 0; r < t.length; r++) {
      let a = t[r];
      if (r > 6) break;
      let s = new FlashSprite();
      let o = new Bitmap(getAirAssetBitmap("placeholder_avatar_png"));
      s.addChild(o);
      this._avatarImages.push(s);
      this.addChild(s);
      s.name = String(r);
      s.addEventListener(FlashMouseEvent.CLICK, this.onAvatarClick);
      s.x = (r + 1) * this._spaceBetweenImages + r * 100;
      s.y = 50;
      this.loadAvatarImage(s, o, a);
    }
    if (t.length > 0) {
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
  async loadAvatarImage(t, r, a) {
    try {
      let s = await ImageLoader.loadBitmapDataFromUrl(this.getAvatarUrl(a));
      if (s == null) return;
      if (t.contains(r)) {
        t.removeChild(r);
      }
      t.addChild(new Bitmap(s));
      if (this._avatarGlow != null) {
        this._avatarGlow.visible = true;
      }
      if (this._avatarHalo != null) {
        this._avatarHalo.visible = true;
      }
      this.hilightAvatar(this._avatarImages[this._selectedAvatarIndex]);
    } catch (s) {
      this.onAvatarImageError(
        new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, s instanceof Error ? s.message : String(s)),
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
  onAvatarImageError(t) {}
  updateDescription() {
    if (this._accounts.length === 0 || this._avatarName == null || this._descriptionField == null) return;
    let t = this._accounts[this._selectedAvatarIndex];
    if (t != null) {
      this._avatarName.text = t.name;
      this._descriptionField.text = t.motto;
    }
  }
  hilightAvatar(t) {
    if (this._avatarGlow == null || this._avatarHalo == null) return;
    let r = t.x + t.width / 2;
    let a = t.y + t.height / 2;
    this._avatarGlow.x = r - this._avatarGlow.width / 2;
    this._avatarGlow.y = a - this._avatarGlow.height / 2 + 15;
    this._avatarHalo.x = r - this._avatarHalo.width / 2;
    this._avatarHalo.y = a + this._avatarHalo.height - 40;
  }
  getAvatarUrl(t) {
    let r = `${this._baseUrl}/habbo-imaging/avatarimage?user=${t.name}`;
    if (this._baseUrl.includes("local") || this._baseUrl.includes("127.0.0.1")) {
      r = `https://www.habbo.com/habbo-imaging/avatarimage?size=m&figure=${t.figure}&direction=2`;
    }
    return r;
  }
  onAvatarClick = __name((t) => {
    let r = t.currentTarget;
    this._selectedAvatarIndex = Number.parseInt(r?.name ?? "0", 10) || 0;
    this.updateDescription();
    this.hilightAvatar(this._avatarImages[this._selectedAvatarIndex]);
    if (this._saveButton != null) {
      this._saveButton.active = true;
    }
  }, "onAvatarClick");
  onCancel = __name((t) => {
    this._context.showScreen(LoginFlow.SCREEN_LOGIN);
  }, "onCancel");
  onChooseAvatar = __name((t) => {
    let r = this._accounts[this._selectedAvatarIndex];
    if (r != null) {
      this._context.loginWithAvatar(r);
    }
  }, "onChooseAvatar");
  onAddedToStage = __name((t) => {
    let r = new Timer(20, 1);
    r.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAlignElements);
    r.start();
  }, "onAddedToStage");
  onAlignElements = __name((t) => {
    if (!(this._saveButton == null || this._cancelButton == null || this._infoContainer == null)) {
      LoaderUI.lineUpVerticallyRevers(this._saveButton, 20, this._infoContainer);
      LoaderUI.alignAnchors(this._infoContainer, 0, LoaderUI.ANCHOR_RIGHT, this._saveButton);
      LoaderUI.lineUpHorizontallyRevers(this._saveButton, 20, this._cancelButton);
    }
  }, "onAlignElements");
};
