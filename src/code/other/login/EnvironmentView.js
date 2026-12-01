var EnvironmentView = class EnvironmentView extends FlashSprite {
  constructor(t) {
    super();
    this._context = t;
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
  }
  static {
    __name(this, "EnvironmentView");
  }
  static ITEMS_PER_ROW = 9;
  static THUMB_SIZE = 160;
  static THUMB_SCALE = 0.5;
  static SPACING = 10;
  _environmentImages = [];
  _titleField = null;
  _infoBalloon = null;
  _environmentName = null;
  _selectedEnvironmentIndex = 0;
  _loginBtn = null;
  _useTicketButton = null;
  _environmentImageContainers = [];
  _selectedIcon = null;
  _environmentTypes = [];
  _initialized = false;
  _selectionMarker = null;
  get disposed() {
    return this._context == null;
  }
  get environmentId() {
    return this._environmentTypes[this._selectedEnvironmentIndex] ?? "";
  }
  get environmentAvailable() {
    let t = this._context?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "";
    return this._environmentTypes.indexOf(t) > -1;
  }
  dispose() {
    if (!this.disposed) {
      this._loginBtn?.dispose();
      this._useTicketButton?.dispose();
      this._environmentImages = [];
      this._context = null;
    }
  }
  init() {
    if (!this._initialized) {
      this._initialized = true;
      if (this._environmentTypes.length === 0) {
        this.initEnvironmentImages();
      }
      this.updateEnvironment();
      this.initView();
    }
  }
  updateEnvironment() {
    let t = this._context?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "";
    let r = this._environmentTypes.indexOf(t);
    if (r === -1) {
      this._selectedEnvironmentIndex = 0;
    } else {
      this._selectedEnvironmentIndex = r;
    }
    this.chooseEnvironment();
  }
  initEnvironmentImages() {
    this._environmentTypes = (this._context?.getProperty("live.environment.list") ?? "")
      .split("/")
      .filter((t) => t !== "");
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_en_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_pt_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_de_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_es_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_fi_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_fr_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_it_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_nl_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_tr_png")));
    this._environmentImages.push(new Bitmap(getAirAssetBitmap("flag_icons_dev_png")));
  }
  initView() {
    this.addTitleField();
    this._infoBalloon = LoaderUI.createBalloon(640, 100, 0, false, 995918, "none");
    this._infoBalloon.visible = false;
    this.addChild(this._infoBalloon);
    this._selectionMarker = new FlashSprite();
    this.addChild(this._selectionMarker);
    this._selectedIcon = new Bitmap(getAirAssetBitmap("flags_icon_selected_png"));
    this._selectionMarker.addChild(this._selectedIcon);
    this._selectionMarker.scaleX = EnvironmentView.THUMB_SCALE;
    this._selectionMarker.scaleY = EnvironmentView.THUMB_SCALE;
    let t = 100;
    for (let r = 0; r < this._environmentImages.length; r++) {
      let a = new FlashSprite();
      let s = this._environmentImages[r];
      if (s != null) {
        a.addChild(s);
      }
      this.addChild(a);
      this._environmentImageContainers.push(a);
      a.name = String(r);
      a.addEventListener(FlashMouseEvent.CLICK, this.onEnvironmentClick);
      a.scaleX = EnvironmentView.THUMB_SCALE;
      a.scaleY = EnvironmentView.THUMB_SCALE;
      let o = EnvironmentView.THUMB_SCALE * EnvironmentView.THUMB_SIZE;
      let d = EnvironmentView.THUMB_SCALE * EnvironmentView.SPACING;
      let c = r % EnvironmentView.ITEMS_PER_ROW;
      let f = Math.floor(r / EnvironmentView.ITEMS_PER_ROW);
      a.x = c * o + c * d;
      a.y = t + f * o + f * d;
    }
    this._environmentName = LoaderUI.createTextField("Title", 20, 16777215, false, true, false, false);
    this._environmentName.width = 260;
    this._environmentName.y = 300;
    this.addChild(this._environmentName);
    this._useTicketButton = new ColouredButton(
      ColouredButton.BUTTON_GREEN,
      "${connection.login.useTicket}",
      new FlashRectangle(0, 300, 0, 40),
      true,
      this.onButtonSelectToken,
    );
    this.addChild(this._useTicketButton);
    this.chooseEnvironment();
  }
  addTitleField() {
    if (this._titleField == null) {
      this._titleField = LoaderUI.createTextField(
        "${connection.login.environment.choose}",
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
  chooseEnvironment() {
    let t = this._environmentImageContainers[this._selectedEnvironmentIndex];
    if (!(t == null || this._selectionMarker == null)) {
      this._selectionMarker.x = t.x - (this._selectionMarker.width - t.width) / 2 - 1;
      this._selectionMarker.y = t.y - (this._selectionMarker.height - t.height) / 2 - 1;
      this._selectionMarker.visible = true;
      if (this._loginBtn != null) {
        this._loginBtn.active = true;
      }
      this.updateDescription();
    }
  }
  updateDescription() {
    if (this._environmentName == null || this._context == null) return;
    let t = this._environmentTypes[this._selectedEnvironmentIndex] ?? "";
    this._environmentName.text = this._context.getProperty(`connection.info.name.${t}`);
  }
  onEnvironmentClick = __name((t) => {
    let r = t.currentTarget;
    this._selectedEnvironmentIndex = Number.parseInt(r?.name ?? "0", 10) || 0;
    this.chooseEnvironment();
    this._context?.updateEnvironment(this._environmentTypes[this._selectedEnvironmentIndex] ?? "", true);
    this.onAlignElements();
  }, "onEnvironmentClick");
  onButtonSelect = __name((t) => {
    this._context?.updateEnvironment(this._environmentTypes[this._selectedEnvironmentIndex] ?? "", false);
    this._context?.showScreen(LoginFlow.SCREEN_LOGIN);
  }, "onButtonSelect");
  onButtonSelectToken = __name((t) => {
    this._context?.updateEnvironment(this._environmentTypes[this._selectedEnvironmentIndex] ?? "", false);
    this._context?.showScreen(LoginFlow.SCREEN_SSO_TOKEN);
  }, "onButtonSelectToken");
  onAddedToStage = __name((t) => {
    let r = new Timer(20, 1);
    r.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAlignElements);
    r.start();
  }, "onAddedToStage");
  onAlignElements = __name((t = null) => {
    if (!(this._infoBalloon == null || this._useTicketButton == null)) {
      LoaderUI.alignAnchors(this, 0, LoaderUI.ANCHOR_CENTRE, this._infoBalloon);
      if (this._loginBtn != null) {
        LoaderUI.alignAnchors(this._infoBalloon, 0, LoaderUI.ANCHOR_RIGHT, this._loginBtn);
        LoaderUI.lineUpHorizontallyRevers(this._loginBtn, 20, this._useTicketButton);
      } else {
        LoaderUI.alignAnchors(this._infoBalloon, 0, LoaderUI.ANCHOR_RIGHT, this._useTicketButton);
      }
    }
  }, "onAlignElements");
};
