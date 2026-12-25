var OnBoardingHcFlow = class OnBoardingHcFlow extends FlashSprite {
  constructor(avatarRenderManager, localizationManager, communicationManager) {
    super();
    this._avatarRenderManager = avatarRenderManager;
    this._localizationManager = localizationManager;
    this._communicationManager = communicationManager;
  }
  static {
    __name(this, "OnBoardingHcFlow");
  }
  static NEW_USER_FLOW_FINISHED_EVENT = "NewUserFlowFinished";
  static AVATAR_NAME_CHANGE = 0;
  static NEW_ROOM_SELECT = 1;
  static LOGO_AREA_HEIGHT = 95;
  static MAIN_AREA_MARGIN = 0;
  static AVATAR_CREATION_WIDTH = 1040;
  static AVATAR_CREATION_HEIGHT = 590;
  _background = null;
  _avatarEditor = null;
  _nameChangeContainer = null;
  _avatarCreationNamePanel = null;
  _dialogFrame = null;
  _roomPickerContainer = null;
  _roomPicker = null;
  _previewerDisposed = false;
  _errorBalloon = null;
  _hcMember = false;
  _nameChangeCompleted = false;
  _mainSprite = null;
  habbo_logo_png = null;
  _selectedName = "";
  _isFemale = false;
  _headerTextField = null;
  _subHeaderTextField = null;
  _showHcItems = false;
  _nameAreaX = 535;
  _nameAreaWidth = 400;
  _suggestedLoginActions = [];
  get disposed() {
    return this._previewerDisposed;
  }
  get avatarRenderManager_() {
    return this._avatarRenderManager;
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get selectedName() {
    return this._selectedName;
  }
  get isFemale() {
    return this._isFemale;
  }
  get debugText() {
    return null;
  }
  init(suggestedLoginActions, creationCallbacks) {
    this._suggestedLoginActions = suggestedLoginActions ?? [];
    this.stage?.addEventListener(FlashEvent.RESIZE, this.onStageResize);
    this._background = new HcOnboardingBackground();
    this.addChild(this._background);
    this.habbo_logo_png = new FlashSprite();
    this.addChild(this.habbo_logo_png);
    let onboardingBitmap = createOnboardingBitmap("logo_new_png");
    onboardingBitmap.x = 40;
    onboardingBitmap.y = 40;
    this.habbo_logo_png.addChild(onboardingBitmap);
    this._mainSprite = new FlashSprite();
    this.addChild(this._mainSprite);
    this._mainSprite.y = OnBoardingHcFlow.LOGO_AREA_HEIGHT;
    this._mainSprite.x = OnBoardingHcFlow.MAIN_AREA_MARGIN;
    this._avatarEditor = new AvatarEditor(
      this,
      creationCallbacks &&
        ((figure, gender) => {
          creationCallbacks.submit(figure, gender, this._avatarCreationNamePanel.isProfilePublic);
        }),
    );
    this._avatarEditor.showHcItems(this._showHcItems);
    this._mainSprite.addChild(this._avatarEditor);
    this._nameChangeContainer = new FlashSprite();
    this._nameChangeContainer.x = this._nameAreaX;
    this._nameChangeContainer.y = 95;
    this._nameChangeContainer.visible = true;
    this._mainSprite.addChild(this._nameChangeContainer);
    this._roomPickerContainer = new FlashSprite();
    this._roomPickerContainer.x = 0;
    this._roomPickerContainer.y = OnBoardingHcFlow.LOGO_AREA_HEIGHT;
    this._roomPickerContainer.visible = false;
    this._mainSprite.addChild(this._roomPickerContainer);
    if (this.isRoomPickingNeeded) {
      this._roomPicker = new RoomPicker(this, this._roomPickerContainer);
      this._roomPicker.fetchThumbnails();
    }
    if (creationCallbacks != null) {
      this._avatarCreationNamePanel = new AvatarCreationNamePanel(this, creationCallbacks);
      this._mainSprite.addChild(this._avatarCreationNamePanel);
      if (this.stage != null) {
        this.stage.focus = null;
        this.stage.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onCreationKeyEvent, false, 1);
        this.stage.addEventListener(FlashKeyboardEvent.KEY_UP, this.onCreationKeyEvent, false, 1);
      }
      this.layoutMainElements();
      this.showChooseStyleHeader();
    } else if (this._suggestedLoginActions.length === 0) {
      this.dispatchEvent(new FlashEvent(OnBoardingHcFlow.NEW_USER_FLOW_FINISHED_EVENT));
      return;
    } else if (this._suggestedLoginActions.includes(OnBoardingHcFlow.AVATAR_NAME_CHANGE)) {
      this.startNameChange();
    } else {
      this.startRoomPicking();
    }
    this.layoutMainElements();
  }
  get creationName() {
    return this._avatarCreationNamePanel?.nameText ?? "";
  }
  updateCreationState(message, isError, canSave, isBusy) {
    this._avatarCreationNamePanel?.update(message, isError, isBusy);
    if (this._avatarEditor != null) {
      this._avatarEditor.mouseChildren = !isBusy;
      this._avatarEditor.setSaveEnabled(canSave);
    }
  }
  dispose() {
    if (!this._previewerDisposed) {
      this.stage?.removeEventListener(FlashEvent.RESIZE, this.onStageResize);
      this.stage?.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onCreationKeyEvent);
      this.stage?.removeEventListener(FlashKeyboardEvent.KEY_UP, this.onCreationKeyEvent);
      this._avatarCreationNamePanel?.releaseFocus();
      this._roomPicker?.dispose();
      this._roomPicker = null;
      this._avatarEditor?.dispose();
      this._avatarEditor = null;
      this._dialogFrame?.dispose();
      this._dialogFrame = null;
      this._background?.dispose();
      this._background = null;
      if (this._mainSprite != null && this.contains(this._mainSprite)) {
        this.removeChild(this._mainSprite);
      }
      this._avatarCreationNamePanel = null;
      this._mainSprite = null;
      this.habbo_logo_png = null;
      this._nameChangeContainer = null;
      this._roomPickerContainer = null;
      this._errorBalloon = null;
      this._headerTextField = null;
      this._subHeaderTextField = null;
      this._avatarRenderManager = null;
      this._localizationManager = null;
      this._communicationManager = null;
      if (this.parent?.contains(this)) {
        this.parent.removeChild(this);
      }
      this._previewerDisposed = true;
    }
  }
  setHcVisibility(showHcItems) {
    this._showHcItems = showHcItems;
  }
  getLocalization(key, defaultValue = null) {
    return this._localizationManager == null
      ? (defaultValue ?? key)
      : this._localizationManager.getLocalization(key, defaultValue ?? key);
  }
  getProperty(key, defaultValue = null) {
    return this._localizationManager == null
      ? (defaultValue ?? "")
      : this._localizationManager.getProperty(key) || defaultValue || "";
  }
  showErrorMessage(message) {
    let textField = LoaderUI.createTextField(message, 9, 16777215, true);
    let balloon = LoaderUI.createBalloon(textField.width + 30, textField.height + 17, -1, true, 11411485);
    LoaderUI.addEtching(textField);
    if (this._errorBalloon != null && this._mainSprite?.contains(this._errorBalloon)) {
      this._mainSprite.removeChild(this._errorBalloon);
    }
    this._errorBalloon = new FlashSprite();
    this._errorBalloon.addChild(balloon);
    this._errorBalloon.addChild(textField);
    textField.x = 15;
    textField.y = 14;
    this._errorBalloon.x = 766;
    this._errorBalloon.y = 577;
    this._errorBalloon.filters = [new GlowFilter(0, 0.24, 6, 6)];
    this._mainSprite?.addChild(this._errorBalloon);
  }
  editorFinished() {
    if (this.isRoomPickingNeeded) {
      this.startRoomPicking();
      return;
    }
    this.dispatchEvent(new FlashEvent(OnBoardingHcFlow.NEW_USER_FLOW_FINISHED_EVENT));
  }
  setHcMembership(hcMember) {
    this._hcMember = hcMember;
  }
  submitName() {
    if (this._dialogFrame != null && this._nameChangeContainer?.visible) {
      this._dialogFrame.submitName();
      return;
    }
    this.editorFinished();
  }
  setNameGender(selectedName, isFemale) {
    this._selectedName = selectedName;
    this._isFemale = isFemale;
  }
  setIsFemale(isFemale) {
    this._isFemale = isFemale;
  }
  nameChangeCompleted(nameChangeCompleted = true) {
    this._nameChangeCompleted = nameChangeCompleted;
    this._avatarEditor?.nameChangeCompleted(nameChangeCompleted);
  }
  showHideButtons(nameIsCorrect) {
    this._avatarEditor?.showHideButtons(nameIsCorrect);
  }
  showPickRoomHeader() {
    if (this._headerTextField != null) {
      this._headerTextField.width = 650;
      this._headerTextField.htmlText = this.getLocalization("onboarding.choose.your.room", "Choose your room");
    }
  }
  showChooseStyleHeader() {
    if (this._headerTextField != null) {
      this._headerTextField.width = 650;
      this._headerTextField.htmlText = this.getLocalization("onboarding.choose.your.style", "My looks");
    }
  }
  roomPickingCompleted() {
    this.dispatchEvent(new FlashEvent(OnBoardingHcFlow.NEW_USER_FLOW_FINISHED_EVENT));
  }
  getNameAreaX() {
    return this._nameAreaX;
  }
  getNameAreaWidth() {
    return this._nameAreaWidth;
  }
  get isRoomPickingNeeded() {
    return this._suggestedLoginActions.includes(OnBoardingHcFlow.NEW_ROOM_SELECT);
  }
  onCreationKeyEvent = __name((keyEvent) => {
    if (keyEvent instanceof FlashKeyboardEvent && keyEvent.keyCode === 9) {
      keyEvent.preventDefault();
    }
    keyEvent.stopImmediatePropagation();
  }, "onCreationKeyEvent");
  onStageResize = __name((event) => {
    if (!this._previewerDisposed) {
      this.layoutMainElements();
    }
  }, "onStageResize");
  layoutMainElements() {
    this._background?.resize();
    if (this._roomPickerContainer != null) {
      this._roomPickerContainer.x = 0;
    }
    if (this.habbo_logo_png != null && this._headerTextField == null) {
      let textField = LoaderUI.createTextField(
        "intro",
        40,
        LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
        false,
        true,
        false,
        false,
        TextFormatAlign.LEFT,
      );
      textField.x = 185;
      textField.y = 45;
      textField.width = 500;
      textField.multiline = false;
      textField.thickness = 50;
      this.habbo_logo_png.addChild(textField);
      this._headerTextField = textField;
    }
    if (this._mainSprite == null) return;
    if (this._avatarCreationNamePanel != null && this.stage != null && this.habbo_logo_png != null) {
      let scale = Math.min(
        1,
        this.stage.stageWidth / OnBoardingHcFlow.AVATAR_CREATION_WIDTH,
        this.stage.stageHeight / OnBoardingHcFlow.AVATAR_CREATION_HEIGHT,
      );
      this.habbo_logo_png.scaleX = this.habbo_logo_png.scaleY = scale;
      this._mainSprite.scaleX = this._mainSprite.scaleY = scale;
      this._mainSprite.x = Math.floor((this.stage.stageWidth - OnBoardingHcFlow.AVATAR_CREATION_WIDTH * scale) / 2);
      this._mainSprite.y = OnBoardingHcFlow.LOGO_AREA_HEIGHT * scale;
      return;
    }
    let requiredWidth = this._mainSprite.width + 20;
    if ((this.stage?.stageWidth ?? 0) > requiredWidth) {
      let mainSpriteX = Math.trunc(((this.stage?.stageWidth ?? 0) - requiredWidth) / 2);
      if (mainSpriteX < OnBoardingHcFlow.MAIN_AREA_MARGIN) {
        mainSpriteX = OnBoardingHcFlow.MAIN_AREA_MARGIN;
      }
      this._mainSprite.x = mainSpriteX;
    } else this._mainSprite.x = OnBoardingHcFlow.MAIN_AREA_MARGIN;
    if (this._avatarEditor != null) {
      this._avatarEditor.x = OnBoardingHcFlow.MAIN_AREA_MARGIN;
      this._nameAreaX = this._avatarEditor.x + this._avatarEditor.width - 125;
    }
    if (this._nameChangeContainer != null) {
      this._nameChangeContainer.x = this._nameAreaX;
    }
    this._mainSprite.y = OnBoardingHcFlow.LOGO_AREA_HEIGHT;
  }
  startNameChange() {
    if (this._nameChangeContainer != null) {
      if (this._dialogFrame == null) {
        this._dialogFrame = new HitchNameChangeDialog(this, this._nameChangeContainer, this.getNameAreaWidth());
      }
      if (this._roomPickerContainer != null) {
        this._roomPickerContainer.visible = false;
      }
      this._nameChangeContainer.visible = true;
      this._nameChangeContainer.x = this._nameAreaX;
      this._dialogFrame.preSelectedGender = this._avatarEditor?.gender ?? AvatarEditor.GENDER_MALE;
      this.layoutMainElements();
      this.showChooseStyleHeader();
    }
  }
  startRoomPicking() {
    if (this._roomPicker != null) {
      if (this._avatarEditor != null) {
        this._avatarEditor.visible = false;
        this._avatarEditor.showHideGrid(false);
      }
      if (this._nameChangeContainer != null) {
        this._nameChangeContainer.visible = false;
      }
      if (this._roomPickerContainer != null) {
        this._roomPickerContainer.visible = true;
      }
      this._roomPicker.init();
      this.layoutMainElements();
      this.showPickRoomHeader();
    }
  }
};
