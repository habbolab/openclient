var AvatarEditor = class AvatarEditor extends FlashSprite {
  constructor(context) {
    super();
    this._context = context;
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  static {
    __name(this, "AvatarEditor");
  }
  static GENDER_MALE = "M";
  static GENDER_FEMALE = "F";
  static GENDER_UNISEX = "U";
  static CHECK_FOR_HC_MEMBERSHIP_FUNCTION = "NewUserReception.newUserCheckHcMembership";
  static MAX_THUMBS_PER_CATEGORY = 5;
  static MAX_SETS_PER_TYPE = 5;
  static COLOR_GRID_COLUMNS = 4;
  static COLOR_GRID_ROWS = 4;
  static CATEGORIES = [
    AvatarFigurePartType.HAIR,
    AvatarFigurePartType.HEAD,
    AvatarFigurePartType.CHEST,
    AvatarFigurePartType.LEGS,
    AvatarFigurePartType.SHOES,
  ];
  static EXTRA_CATEGORIES = [];
  static RANDOM_MALE_FIGURES = [
    "hr-891-34.hd-209-10.ch-255-71.lg-280-81",
    "hr-893-42.hd-209-19.ch-230-80.lg-3290-82.sh-906-64",
    "hr-889-34.hd-200-1.ch-3030-73.lg-3023-88.sh-300-64",
    "hr-145-42.hd-185-1.ch-230-66.lg-270-82.sh-290-81",
    "hr-110-38.hd-190-1.ch-3030-85.lg-275-84.sh-290-74",
    "hr-891-42.hd-190-14.ch-230-64.lg-3290-64.sh-906-64",
    "hr-110-35.hd-185-1.ch-3110-80-25.lg-270-84.sh-905-80",
    "hr-145-43.hd-209-1.ch-809-80.lg-275-82.sh-906-64",
    "hr-889-42.hd-207-1370.ch-230-80.lg-280-80.sh-906-64",
    "hr-891-48.hd-200-1370.ch-809-84.lg-3290-84.sh-300-84",
    "hd-190-30.ch-230-82.lg-275-72.sh-905-88",
    "hd-185-10.ch-3110-85-25.lg-275-82.sh-300-84",
    "hr-893-40.hd-200-14.ch-255-75.lg-280-75.sh-906-75",
    "hr-889-45.hd-190-1370.ch-255-68.lg-3023-88.sh-906-68",
    "hr-110-45.hd-200-1371.ch-255-85.lg-280-84.sh-3068-85-25",
    "hr-893-35.hd-185-10.ch-230-1408.lg-275-72",
    "hr-145-42.hd-200-10.ch-255-64.lg-3290-64.sh-906-64",
    "hr-889-42.hd-209-10.ch-809-81.lg-3290-64.sh-300-64",
    "hr-110-39.hd-190-1371.ch-3110-80-25.lg-275-81.sh-3068-83-25",
    "hr-891-48.hd-185-20.ch-3030-71.lg-3023-80.sh-300-81",
    "hr-145-37.hd-200-1.ch-3030-75.lg-270-80.sh-3068-83-25",
    "hr-891-44.hd-207-1.ch-809-76.lg-270-76.sh-3068-76-25",
    "hr-145-48.hd-185-20.ch-3110-76-25.lg-270-74.sh-290-75",
    "hr-110-44.hd-200-30.ch-809-83.lg-270-84.sh-300-64",
    "hr-891-34.hd-207-14.ch-230-81.lg-270-76.sh-290-80",
  ];
  static RANDOM_FEMALE_FIGURES = [
    "hr-891-40.hd-627-1371.ch-665-66.lg-700-82.sh-3068-68-25",
    "hr-515-48.hd-628-1.ch-635-73.lg-695-81.sh-735-83",
    "hr-891-35.hd-625-8.ch-685-73.lg-715-73.sh-907-73",
    "hr-837-45.hd-627-14.ch-670-76.lg-695-71.sh-907-73",
    "hr-892-48.hd-605-14.ch-685-64.lg-700-72.sh-906-64",
    "hr-893-32.hd-628-20.ch-823-76.lg-710-82.sh-735-76",
    "hr-892-32.hd-628-1.ch-665-81.lg-700-80.sh-3068-81-25",
    "hr-893-40.hd-610-12.ch-670-81.lg-716-81-25.sh-725-83",
    "hr-891-42.hd-625-10.ch-635-64.lg-695-64.sh-906-64",
    "hd-625-1370.ch-823-72.lg-710-74.sh-725-74",
    "hr-515-45.hd-628-1.ch-823-75.lg-710-73.sh-3068-84-25",
    "hr-893-34.hd-605-19.ch-685-84.lg-695-85.sh-906-85",
    "hr-837-39.hd-610-1.ch-685-91.lg-695-90.sh-906-80",
    "hr-891-34.hd-610-1369.ch-635-74.lg-695-82.sh-906-71",
    "hr-892-39.hd-628-1370.ch-670-64.lg-716-64-25.sh-907-64",
    "hr-837-46.hd-627-20.ch-665-76.lg-716-68-25",
    "hr-892-37.hd-605-10.ch-665-88.lg-700-88",
    "hr-892-48.hd-628-1371.ch-823-82.lg-700-71.sh-725-81",
    "hr-891-36.hd-625-8.ch-670-80.lg-715-80.sh-907-80",
    "hr-891-48.hd-628-12.ch-823-64.lg-715-64.sh-907-76",
    "hr-837-48.hd-627-14.ch-685-73.lg-695-76.sh-907-82",
    "hr-893-48.hd-605-1371.ch-665-74.lg-700-72.sh-725-74",
    "hr-515-35.hd-625-10.ch-665-72.lg-695-72.sh-906-64",
    "hr-837-35.hd-628-1.ch-635-81.lg-710-75.sh-735-81",
    "hr-893-44.hd-628-30.ch-670-76.lg-715-76.sh-907-76",
  ];
  _gender = AvatarEditor.GENDER_MALE;
  _thumbs = new Map();
  _colors = new Map();
  _selectedSetIdsByGender = new Map();
  _selectedColorIdsByGender = new Map();
  _editedSetType = AvatarFigurePartType.HAIR;
  _grid = null;
  _bottomGrid = null;
  _colorGrid = null;
  _figureContainer = null;
  _avatarImageListener = null;
  updateGrids = null;
  _randomizeButton = null;
  _currentlyEditedThumb = null;
  _saveButton = null;
  _maleRadioButton = null;
  _femaleRadioButton = null;
  _genderButtonGroup = null;
  _showHcItems = false;
  _allThumbButtons = [];
  _hairThumbButtons = [];
  _selectedColors = new Map();
  _cloudsAnimation = null;
  _multiColorSets = new Map();
  _hcMember = false;
  _hcLockOverlay = null;
  _previewerDisposed = false;
  get disposed() {
    return this._previewerDisposed;
  }
  get gender() {
    return this._gender;
  }
  showHcItems(showHcItems) {
    this._showHcItems = showHcItems;
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (
        this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage),
          this.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage),
          this.initSelectionsForGender(),
          this._figureContainer?.bitmapData?.dispose();
        this.numChildren > 0;
      )
        this.removeChildAt(0);
      this._thumbs.clear();
      this._colors.clear();
      this._selectedSetIdsByGender.clear();
      this._selectedColorIdsByGender.clear();
      this._selectedColors.clear();
      this._multiColorSets.clear();
      this._allThumbButtons = [];
      this._hairThumbButtons = [];
      this._grid = null;
      this._bottomGrid = null;
      this._colorGrid = null;
      this._figureContainer = null;
      this._randomizeButton = null;
      this._currentlyEditedThumb = null;
      this._saveButton = null;
      this._maleRadioButton = null;
      this._femaleRadioButton = null;
      this._genderButtonGroup = null;
      this._cloudsAnimation = null;
      this._hcLockOverlay = null;
      this._previewerDisposed = true;
    }
  }
  avatarImageReady(t) {
    if (!(this._previewerDisposed || this.stage == null || this.updateGrids != null)) {
      this.updateGrids = requestAnimationFrame(() => {
        this.updateGrids = null;
        this.rebuildGrids(false);
      });
    }
  }
  recheckHcMembership() {
    HabboWebTools.closeWebPageAndRestoreClient();
    if (ExternalInterface.available) {
      ExternalInterface.call(AvatarEditor.CHECK_FOR_HC_MEMBERSHIP_FUNCTION);
    }
  }
  checkForHcMembership(t) {
    if (t === "OK") {
      this._hcMember = true;
      this.populateColors();
      if (this._hcLockOverlay != null) {
        this._hcLockOverlay.visible = false;
      }
    }
  }
  nameChangeCompleted(t = false) {
    this._context.editorFinished();
  }
  showHideGrid(t = false) {
    if (this._grid != null) {
      this._grid.visible = t;
    }
    if (this._colorGrid != null) {
      this._colorGrid.visible = t;
    }
    if (this._maleRadioButton != null) {
      this._maleRadioButton.visible = t;
    }
    if (this._femaleRadioButton != null) {
      this._femaleRadioButton.visible = t;
    }
    if (this._saveButton != null) {
      this._saveButton.visible = t;
    }
  }
  showHideButtons(t) {
    if (this._saveButton != null) {
      this._saveButton.visible = t;
    }
  }
  onRandomize = __name((t) => {
    this.setRandomFigure();
  }, "onRandomize");
  onAddedToStage = __name((t) => {
    this.addFigureImage();
    this.addHeaders();
    this.addGenderButtons();
    this._grid = new FlashSprite();
    this._grid.x = 40;
    this._grid.y = 50;
    this.addChild(this._grid);
    this._bottomGrid = new FlashSprite();
    this._bottomGrid.x = 40;
    this._bottomGrid.y = 365;
    this.addChild(this._bottomGrid);
    this._colorGrid = new FlashSprite();
    this._colorGrid.x = 375;
    this._colorGrid.y = 50;
    this.addChild(this._colorGrid);
    this.populateColors();
    if (this._maleRadioButton != null) {
      this._maleRadioButton.selected = true;
    }
  }, "onAddedToStage");
  handleRemovedFromStage = __name((t) => {
    this.initSelectionsForGender();
  }, "handleRemovedFromStage");
  initSelectionsForGender() {
    this._avatarImageListener?.dispose();
    if (this.updateGrids != null) {
      cancelAnimationFrame(this.updateGrids);
      this.updateGrids = null;
    }
  }
  addFigureImage() {
    let nameAreaX = this._context.getNameAreaX();
    let nameAreaWidth = this._context.getNameAreaWidth();
    this._figureContainer = new Bitmap();
    this._figureContainer.x = nameAreaX + Math.trunc(nameAreaWidth / 2) + 15;
    this._figureContainer.y = 90;
    this._figureContainer.scaleX = 2;
    this._figureContainer.scaleY = 2;
    let onboardingBitmap = createOnboardingBitmap("avatar_halo_png");
    onboardingBitmap.x = this._figureContainer.x + 35;
    onboardingBitmap.y = 290;
    onboardingBitmap.blendMode = "overlay";
    let onboardingBitmap2 = createOnboardingBitmap("avatar_glow_png");
    onboardingBitmap2.x = this._figureContainer.x - 55;
    onboardingBitmap2.y = 90;
    onboardingBitmap2.blendMode = BlendMode.ADD;
    this.addChild(onboardingBitmap);
    this.addChild(onboardingBitmap2);
    this.addChild(this._figureContainer);
    this._cloudsAnimation = new RandomAvatarCloudsAnimation();
    this._cloudsAnimation.x = this._figureContainer.x;
    this._cloudsAnimation.y = this._figureContainer.y;
    this._cloudsAnimation.visible = false;
    this.addChild(this._cloudsAnimation);
  }
  addHeaders() {
    let textField = LoaderUI.createTextField(
      "headerText",
      24,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
      false,
      false,
    );
    textField.width = 300;
    textField.thickness = 50;
    textField.htmlText = this._context.getLocalization("onboarding.your.looks", "Choose looks");
    textField.x = 35;
    textField.y = 5;
    this.addChild(textField);
    let textField2 = LoaderUI.createTextField(
      "headerText",
      24,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
      false,
      false,
    );
    textField2.width = 300;
    textField2.thickness = 50;
    textField2.htmlText = this._context.getLocalization("onboarding.your.colour", "Choose colour");
    textField2.x = 370;
    textField2.y = 5;
    this.addChild(textField2);
    let textField3 = LoaderUI.createTextField(
      "headerText",
      24,
      LoaderUI.HITCH_TEXT_BODY_COLOUR,
      false,
      true,
      false,
      false,
    );
    textField3.width = 300;
    textField3.thickness = 50;
    textField3.htmlText = this._context.getLocalization("onboarding.this.is.your.habbo", "This is your Habbo");
    textField3.x = 650;
    textField3.y = 5;
    this.addChild(textField3);
  }
  addGenderButtons() {
    let nameAreaX = this._context.getNameAreaX();
    let nameAreaWidth = this._context.getNameAreaWidth();
    let flashSprite = new FlashSprite();
    flashSprite.y = 105;
    this._genderButtonGroup = new RadioButtonGroup(this.onChooseGender);
    this._maleRadioButton = new RadioButton(
      this._context.getLocalization("gender.male", "Male"),
      this._genderButtonGroup,
      LoaderUI.STYLE_HITCH,
      getOnboardingBitmapData("button_boy_active_png"),
      getOnboardingBitmapData("button_boy_png"),
      8231575,
    );
    this._maleRadioButton.name = AvatarEditor.GENDER_MALE;
    this._femaleRadioButton = new RadioButton(
      this._context.getLocalization("gender.female", "Female"),
      this._genderButtonGroup,
      LoaderUI.STYLE_HITCH,
      getOnboardingBitmapData("button_girl_active_png"),
      getOnboardingBitmapData("button_girl_png"),
      8231575,
    );
    this._femaleRadioButton.name = AvatarEditor.GENDER_FEMALE;
    flashSprite.addChild(this._maleRadioButton);
    flashSprite.addChild(this._femaleRadioButton);
    flashSprite.x = nameAreaX + 120;
    this.addChild(flashSprite);
    this._saveButton = new ColouredButton(
      ColouredButton.BUTTON_GREEN,
      this._context.getLocalization("onboarding.button.ready", "I'm ready"),
      new FlashRectangle(685, 435, 0, 40),
      true,
      this.saveOutfit,
      14211288,
    );
    this.addChild(this._saveButton);
    this._saveButton.x = nameAreaX + Math.trunc((nameAreaWidth - this._saveButton.width) / 2) + 20;
    this._randomizeButton = new randomizeButton(0, -10, this.onRandomize, 14211288);
    flashSprite.addChild(this._randomizeButton);
    LoaderUI.lineUpHorizontally(this._maleRadioButton, 60, this._femaleRadioButton, 30, this._randomizeButton);
    let textField = LoaderUI.createTextField(
      "bottomText",
      12,
      LoaderUI.HITCH_TEXT_HIGHLIGHT_COLOUR,
      true,
      true,
      false,
      false,
    );
    textField.htmlText = this._context.getLocalization(
      "onboarding.cant.decide",
      "Can't decide? Don't worry, you can change your clothes later!",
    );
    textField.width = 300;
    textField.x = 715;
    textField.y = 380;
    this.addChild(textField);
  }
  onChooseGender = __name(() => {
    let selected = this._genderButtonGroup?.selected;
    if (selected != null) {
      this._gender = selected.name;
      this._context.setIsFemale(this._gender === AvatarEditor.GENDER_FEMALE);
      this.setRandomFigure();
    }
  }, "onChooseGender");
  clearGrids() {
    if (this._grid != null) for (; this._grid.numChildren > 0;) this._grid.removeChildAt(0);
    if (this._bottomGrid != null) for (; this._bottomGrid.numChildren > 0;) this._bottomGrid.removeChildAt(0);
    this._allThumbButtons = [];
    this._hairThumbButtons = [];
    this._thumbs.clear();
  }
  rebuildGrids(t) {
    this.clearGrids();
    this.populateThumbs();
    for (let i = 0; i < AvatarEditor.CATEGORIES.length; i++) {
      let a = AvatarEditor.CATEGORIES[i];
      let s = this._thumbs.get(a) ?? [];
      let o = this.getSelectedColorsForGender(this._gender).get(a) ?? [];
      let d = Math.min(s.length, AvatarEditor.MAX_THUMBS_PER_CATEGORY);
      if (a === AvatarFigurePartType.HAIR) {
        this._hairThumbButtons = [];
      }
      for (let j = 0; j < d; j++) {
        let l = (s[j] ?? "").split("-");
        let b = l[0] ?? "";
        let _ = l[1] ?? "";
        if (o.length > 1) {
          this._multiColorSets.set(_, [...o]);
        }
        let u = j * 50 + j * 10;
        let p = i * 53 + i * 10;
        let roundButton = new RoundButton(u, p, this.gridClick);
        let v = t
          ? (this._context.avatarRenderManager_?.createAvatarImage(
              l.concat(o).join("-"),
              AvatarScaleType.LARGE,
              null,
              this,
            ) ?? null)
          : (this._context.avatarRenderManager_?.createAvatarImage(l.concat(o).join("-"), AvatarScaleType.LARGE) ??
            null);
        let croppedImage = v?.getCroppedImage(
          b === AvatarFigurePartType.HEAD ? AvatarSetType.HEAD : AvatarSetType.FULL,
        );
        this._grid?.addChild(roundButton);
        this._allThumbButtons.push(roundButton);
        if (b === AvatarFigurePartType.HAIR) {
          this._hairThumbButtons.push(roundButton);
        }
        if (croppedImage != null) {
          roundButton.addIcon(croppedImage);
        }
        v?.dispose();
        roundButton.name = `${b}_${_}`;
        if (this._currentlyEditedThumb != null && roundButton.name === this._currentlyEditedThumb.name) {
          roundButton.select();
          this._currentlyEditedThumb = roundButton;
          this._currentlyEditedThumb.currentlyEditing();
        }
      }
    }
    this.updateSelections();
  }
  updateFigure() {
    let t = this;
    let r = {
      get disposed() {
        return t._avatarImageListener !== this;
      },
      dispose() {
        if (!this.disposed) {
          t._avatarImageListener = null;
        }
      },
      avatarImageReady(a) {
        if (!this.disposed) {
          this.dispose();
          t.updateOnboardingAvatarImage(a);
        }
      },
    };
    this._avatarImageListener = r;
    this.updateOnboardingAvatarImage(this.getFigure(), r);
    this.updateSelections();
  }
  updateOnboardingAvatarImage(t, r = null) {
    let figureContainer = this._figureContainer;
    let avatarImage = this._context.avatarRenderManager_?.createAvatarImage(t, AvatarScaleType.LARGE, this._gender, r);
    if (figureContainer == null || avatarImage == null || r?.disposed) {
      avatarImage?.dispose();
      return;
    }
    try {
      avatarImage.setDirection(AvatarSetType.FULL, 4);
      let o = avatarImage.getImage(AvatarSetType.FULL, false)?.clone();
      if (o != null) {
        let bitmapData = figureContainer.bitmapData;
        figureContainer.bitmapData = o;
        bitmapData?.dispose();
      }
    } finally {
      avatarImage.dispose();
    }
  }
  getFigure() {
    let t = [];
    let selectedSetsForGender = this.getSelectedSetsForGender(this._gender);
    let selectedColorsForGender = this.getSelectedColorsForGender(this._gender);
    for (let [s, o] of selectedSetsForGender.entries()) {
      let d = [...(selectedColorsForGender.get(s) ?? [])];
      if (d.length > 1) {
        d[1] = "25";
      }
      t.push([s, o].concat(d).join("-"));
    }
    return t.join(".");
  }
  setRandomFigure() {
    let r = this.getRandomFigureData().split(".");
    let selectedSetsForGender = this.getSelectedSetsForGender(this._gender);
    let selectedColorsForGender = this.getSelectedColorsForGender(this._gender);
    let o = "";
    for (let d of r) {
      let c = d.split("-");
      if (c.length < 3) continue;
      let f = c[0] ?? "";
      let l = c[1] ?? "";
      let b = [c[2] ?? ""];
      selectedSetsForGender.set(f, l);
      if (c.length > 3 && c[3] != null) {
        b.push(c[3]);
      }
      selectedColorsForGender.set(f, b);
      let u = (this._colors.get(f) ?? []).find((p) => p.name === `${f}_${c[2]}`);
      this.setSelectedColor(f, u);
      if (f === AvatarFigurePartType.HAIR) {
        o = `${f}_${l}`;
      }
    }
    this._editedSetType = AvatarFigurePartType.HAIR;
    this._currentlyEditedThumb = null;
    this.rebuildGrids(true);
    this.updateFigure();
    this.renderColors();
    for (let d of this._hairThumbButtons)
      if (d.name === o) {
        d.select();
        d.currentlyEditing();
        this._currentlyEditedThumb = d;
        break;
      }
    if (this._cloudsAnimation != null) {
      this._cloudsAnimation.visible = true;
      this._cloudsAnimation.startAnimation();
    }
  }
  getRandomFigureData() {
    let t =
      this._gender === AvatarEditor.GENDER_MALE ? AvatarEditor.RANDOM_MALE_FIGURES : AvatarEditor.RANDOM_FEMALE_FIGURES;
    let selectedSetsForGender = this.getSelectedSetsForGender(this._gender);
    let a = t.filter(
      (o) =>
        o.split(".").filter((c) => {
          let [f, l] = c.split("-");
          return selectedSetsForGender.get(f) !== l;
        }).length > 1,
    );
    let s = a.length > 0 ? a : t;
    return s[Math.floor(Math.random() * s.length)];
  }
  populateThumbs() {
    for (let t of AvatarEditor.CATEGORIES) this._thumbs.set(t, this.populateCategory(t));
    this._thumbs.set(AvatarFigurePartType.EYE_ACCESSORY, this.populateCategory(AvatarFigurePartType.EYE_ACCESSORY));
    this._thumbs.set(AvatarFigurePartType.FACE_ACCESSORY, this.populateCategory(AvatarFigurePartType.FACE_ACCESSORY));
    this._thumbs.set(AvatarFigurePartType.HEAD_ACCESSORY, this.populateCategory(AvatarFigurePartType.HEAD_ACCESSORY));
  }
  populateColors() {
    let figureData = this._context.avatarRenderManager_?.getFigureData();
    this._colors.clear();
    if (figureData != null)
      for (let r of AvatarEditor.CATEGORIES.concat(AvatarEditor.EXTRA_CATEGORIES)) {
        let setType = figureData.getSetType(r);
        if (setType == null) continue;
        let palette = figureData.getPalette(setType.paletteID);
        if (palette == null) continue;
        let o = [];
        for (let d of palette.colors.values()) {
          if (o.length === AvatarEditor.COLOR_GRID_ROWS * AvatarEditor.COLOR_GRID_COLUMNS) break;
          if (d.isSelectable) {
            o.push(this.createColorButton(d, r));
          }
        }
        o.sort((d, c) => d.index - c.index);
        this._colors.set(r, o);
      }
  }
  createColorButton(partColor, r) {
    let colorButton = new ColorButton(0, 0, this.colorSelected, 16777215, partColor.rgb);
    colorButton.name = `${r}_${partColor.id}`;
    colorButton.setColor(partColor.rgb);
    colorButton.index = partColor.index;
    colorButton.club = partColor.clubLevel > 0;
    return colorButton;
  }
  colorSelected = __name((t) => {
    let r = t.name.split("_");
    let a = r[0] ?? "";
    let o = [r[1] ?? ""];
    let d = this.getSelectedSetsForGender(this._gender).get(a);
    let c = d != null ? this._multiColorSets.get(d) : null;
    if (c != null && c.length > 1) {
      o.push("25");
    }
    this.getSelectedColorsForGender(this._gender).set(a, o);
    this.setSelectedColor(a, t);
    this.rebuildGrids(true);
    this.updateFigure();
  }, "colorSelected");
  setSelectedColor(t, r) {
    this._selectedColors.get(t)?.unselect();
    if (r == null) {
      this._selectedColors.delete(t);
      return;
    }
    this._selectedColors.set(t, r);
    r.select();
  }
  renderColors() {
    if (this._colorGrid == null) return;
    for (; this._colorGrid.numChildren > 0;) this._colorGrid.removeChildAt(0);
    let t = this._colors.get(this._editedSetType);
    if (t != null)
      for (let i = 0; i < t.length; i++) {
        let a = t[i];
        let s = i % AvatarEditor.COLOR_GRID_COLUMNS;
        let o = Math.trunc(i / AvatarEditor.COLOR_GRID_COLUMNS);
        a.x = s * 50 + s * 2;
        a.y = o * 53 + o * 10;
        this._colorGrid.addChild(a);
      }
  }
  populateCategory(t) {
    let r = [];
    let figureData = this._context.avatarRenderManager_?.getFigureData();
    let setType = figureData?.getSetType(t) ?? null;
    let o = setType != null ? (figureData?.getPalette(setType.paletteID) ?? null) : null;
    if (setType == null || o == null) return r;
    let d = 0;
    for (let c of setType.partSets.getValues()) {
      let f = true;
      if (c.clubLevel > 0) {
        f = this._showHcItems;
      }
      if (
        !(!f || !c.hiddenLayers || (c.gender !== this._gender && c.gender !== AvatarEditor.GENDER_UNISEX)) &&
        (r.push([t, c.id].join("-")), d++, d === AvatarEditor.MAX_SETS_PER_TYPE)
      )
        break;
    }
    return r;
  }
  getCurrentlySelectedItems() {
    let t = [];
    let selectedSetsForGender = this.getSelectedSetsForGender(this._gender);
    for (let a of AvatarEditor.CATEGORIES) {
      let s = selectedSetsForGender.get(a);
      if (s != null) {
        t.push(s);
      }
    }
    for (let a of AvatarEditor.EXTRA_CATEGORIES) {
      let s = selectedSetsForGender.get(a);
      if (s != null) {
        t.push(s);
      }
    }
    return t;
  }
  updateSelections() {
    let currentlySelectedItems = this.getCurrentlySelectedItems();
    for (let r of this._allThumbButtons) {
      let s = r.name.split("_")[1] ?? "";
      if (currentlySelectedItems.includes(s)) {
        r.select();
      } else {
        r.unselect();
      }
    }
  }
  gridClick = __name((currentlyEditedThumb) => {
    let r = currentlyEditedThumb.name.split("_");
    let a = r[0] ?? "";
    let s = r[1] ?? "";
    let currentlySelectedItems = this.getCurrentlySelectedItems();
    this._currentlyEditedThumb?.unselect();
    let d = currentlySelectedItems.includes(s);
    this._currentlyEditedThumb = currentlyEditedThumb;
    if (
      a === AvatarFigurePartType.HEAD ||
      a === AvatarFigurePartType.LEGS ||
      (this._gender === AvatarEditor.GENDER_FEMALE && a === AvatarFigurePartType.CHEST)
    ) {
      d = false;
    }
    this._editedSetType = a;
    if (d) {
      this.getSelectedSetsForGender(this._gender).delete(this._editedSetType);
      this._currentlyEditedThumb = null;
    } else {
      this.getSelectedSetsForGender(this._gender).set(this._editedSetType, s);
      this._currentlyEditedThumb.select();
      this._currentlyEditedThumb.currentlyEditing();
    }
    this.updateFigure();
    this.renderColors();
  }, "gridClick");
  saveOutfit = __name((t) => {
    this._context.communicationManager?.connection.send(
      new UpdateFigureDataMessageComposer(this.getFigure(), this._gender.toLowerCase()),
    );
    this._context.submitName();
  }, "saveOutfit");
  getSelectedSetsForGender(t) {
    let r = this._selectedSetIdsByGender.get(t);
    if (r == null) {
      r = new Map();
      this._selectedSetIdsByGender.set(t, r);
    }
    return r;
  }
  getSelectedColorsForGender(t) {
    let r = this._selectedColorIdsByGender.get(t);
    if (r == null) {
      r = new Map();
      this._selectedColorIdsByGender.set(t, r);
    }
    return r;
  }
};
