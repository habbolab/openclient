var EnvironmentView = class EnvironmentView extends FlashSprite {
  constructor(context) {
    super();
    this._context = context;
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
    let property = this._context?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "";
    return this._environmentTypes.indexOf(property) > -1;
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
    let property = this._context?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "";
    let index = this._environmentTypes.indexOf(property);
    if (index === -1) {
      this._selectedEnvironmentIndex = 0;
    } else {
      this._selectedEnvironmentIndex = index;
    }
    this.chooseEnvironment();
  }
  initEnvironmentImages() {
    this._environmentTypes = (this._context?.getProperty("live.environment.list") ?? "")
      .split("/")
      .filter((environmentType) => environmentType !== "");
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
    let top = 100;
    for (let i = 0; i < this._environmentImages.length; i++) {
      let flashSprite = new FlashSprite();
      let image = this._environmentImages[i];
      if (image != null) {
        flashSprite.addChild(image);
      }
      this.addChild(flashSprite);
      this._environmentImageContainers.push(flashSprite);
      flashSprite.name = String(i);
      flashSprite.addEventListener(FlashMouseEvent.CLICK, this.onEnvironmentClick);
      flashSprite.scaleX = EnvironmentView.THUMB_SCALE;
      flashSprite.scaleY = EnvironmentView.THUMB_SCALE;
      let cellSize = EnvironmentView.THUMB_SCALE * EnvironmentView.THUMB_SIZE;
      let cellSpacing = EnvironmentView.THUMB_SCALE * EnvironmentView.SPACING;
      let column = i % EnvironmentView.ITEMS_PER_ROW;
      let row = Math.floor(i / EnvironmentView.ITEMS_PER_ROW);
      flashSprite.x = column * cellSize + column * cellSpacing;
      flashSprite.y = top + row * cellSize + row * cellSpacing;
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
    let container = this._environmentImageContainers[this._selectedEnvironmentIndex];
    if (!(container == null || this._selectionMarker == null)) {
      this._selectionMarker.x = container.x - (this._selectionMarker.width - container.width) / 2 - 1;
      this._selectionMarker.y = container.y - (this._selectionMarker.height - container.height) / 2 - 1;
      this._selectionMarker.visible = true;
      if (this._loginBtn != null) {
        this._loginBtn.active = true;
      }
      this.updateDescription();
    }
  }
  updateDescription() {
    if (this._environmentName == null || this._context == null) return;
    let environmentType = this._environmentTypes[this._selectedEnvironmentIndex] ?? "";
    this._environmentName.text = this._context.getProperty(`connection.info.name.${environmentType}`);
  }
  onEnvironmentClick = __name((event) => {
    let currentTarget = event.currentTarget;
    this._selectedEnvironmentIndex = Number.parseInt(currentTarget?.name ?? "0", 10) || 0;
    this.chooseEnvironment();
    this._context?.updateEnvironment(this._environmentTypes[this._selectedEnvironmentIndex] ?? "", true);
    this.onAlignElements();
  }, "onEnvironmentClick");
  onButtonSelect = __name((event) => {
    this._context?.updateEnvironment(this._environmentTypes[this._selectedEnvironmentIndex] ?? "", false);
    this._context?.showScreen(LoginFlow.SCREEN_LOGIN);
  }, "onButtonSelect");
  onButtonSelectToken = __name((event) => {
    this._context?.updateEnvironment(this._environmentTypes[this._selectedEnvironmentIndex] ?? "", false);
    this._context?.showScreen(LoginFlow.SCREEN_SSO_TOKEN);
  }, "onButtonSelectToken");
  onAddedToStage = __name((event) => {
    let timer = new Timer(20, 1);
    timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAlignElements);
    timer.start();
  }, "onAddedToStage");
  onAlignElements = __name((event = null) => {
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
