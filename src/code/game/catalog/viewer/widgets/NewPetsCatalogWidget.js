var NewPetsCatalogWidget = class NewPetsCatalogWidget extends CatalogWidget {
  constructor(r, catalog) {
    super(r);
    this._catalog = catalog;
  }
  static {
    __name(this, "NewPetsCatalogWidget");
  }
  static NORMAL_SIZE_PETS = [15];
  static MAX_PALETTES = 20;
  _offers = null;
  _inputField = null;
  _petTypeIndex = -1;
  _selectedPaletteIndex = -1;
  _selectedProductCode = "";
  _nameApprovalPending = false;
  _isWidgetDisposed = false;
  _availablePalettes = null;
  _priceOnProductWindow = null;
  _imageResultId = -1;
  dispose() {
    if (!this._isWidgetDisposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.APPROVE_NAME_RESULT, this.onApproveNameResult);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELLABLE_PET_PALETTES, this.onSellablePetPalettes);
      this._nameApprovalPending = false;
      this._offers?.dispose();
      this._offers = null;
      this._availablePalettes = null;
      this._catalog = null;
      this._priceOnProductWindow = null;
      this._inputField = null;
      this._isWidgetDisposed = true;
      super.dispose();
    }
  }
  init() {
    if (
      !super.init() ||
      ((this._nameApprovalPending = false),
      (this._inputField = this.window?.findChildByName("name_input_text") ?? null),
      this._inputField == null) ||
      ((this._inputField.caption = ""), (this._offers = new HabboMap()), (this.page?.offers.length ?? 0) === 0)
    )
      return false;
    let r = this.page?.offers[0];
    return r == null ||
      ((this._petTypeIndex = this.getPetTypeIndexFromProduct(r.localizationId)), this._petTypeIndex < 8)
      ? false
      : ((this._selectedProductCode = r.localizationId),
        this.updateAvailablePalettes(r.localizationId),
        (this._selectedPaletteIndex = (this._availablePalettes?.length ?? 0) > 0 ? 0 : -1),
        this._offers.add(this._petTypeIndex, r),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.APPROVE_NAME_RESULT, this.onApproveNameResult),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELLABLE_PET_PALETTES, this.onSellablePetPalettes),
        true);
  }
  imageReady(r, bitmapData) {
    if (!this.disposed) {
      if (r === this._imageResultId) {
        this.setPreviewImage(bitmapData, true);
        this.onWidgetsInitialized();
      }
    }
  }
  imageFailed(r) {}
  onWidgetsInitialized = __name((r = null) => {
    if (this._isWidgetDisposed) return;
    this.events?.dispatchEvent?.(new CatalogWidgetPurchaseOverrideEvent(this.onPurchase));
    let withIndex = this._offers?.getWithIndex(0) ?? null;
    if (withIndex != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(withIndex));
    }
    this.initializePaletteSelection();
  }, "onWidgetsInitialized");
  initializePaletteSelection() {
    if (this._availablePalettes == null) return;
    let r = [];
    for (let t = 0; t < NewPetsCatalogWidget.MAX_PALETTES && t < this._availablePalettes.length; t++) {
      let i = this._availablePalettes[t];
      if (i == null) continue;
      let petColor = this._catalog?.roomEngine?.getPetColor(this._petTypeIndex, i.paletteId);
      if (petColor != null) {
        if (petColor.primaryColor === petColor.secondaryColor) {
          r.push([petColor.primaryColor]);
        } else {
          r.push([petColor.primaryColor, petColor.secondaryColor]);
        }
      }
    }
    // patch 025-pet-colour-bar-only-with-colours
    let colourGrid = this.window?.parent?.findChildByName("colourGridWidget");
    if (colourGrid != null) colourGrid.visible = r.length > 1;
    // end patch 025-pet-colour-bar-only-with-colours
    this.events?.dispatchEvent?.(
      new CatalogWidgetMultiColoursEvent(r, "ctlg_clr_27x22_1", "ctlg_clr_27x22_2", "ctlg_clr_27x22_3"),
    );
  }
  onColourIndex = __name((r) => {
    this.selectedPalette(r.index);
  }, "onColourIndex");
  selectedPalette(r) {
    if ((this._availablePalettes?.length ?? 0) === 0) return;
    let t = r;
    if (t < 0 || t >= (this._availablePalettes?.length ?? 0)) {
      t = 0;
    }
    this._selectedPaletteIndex = t;
    this.updateImage();
  }
  getPetLocalization() {
    if (this._selectedPaletteIndex < 0 || this._availablePalettes == null) return "";
    let r = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    if (r == null) return "";
    let raceLocalizationKey = this.getRaceLocalizationKey(this._petTypeIndex, r.breedId);
    return (
      this._catalog?.localization?.getLocalization(raceLocalizationKey, raceLocalizationKey) ?? raceLocalizationKey
    );
  }
  onPurchase = __name((r) => {
    if (!(this._nameApprovalPending || this.getPurchaseParameters() === "")) {
      this._nameApprovalPending = true;
      this._catalog?.approveName(this._inputField?.caption ?? "", 1);
    }
  }, "onPurchase");
  onSelectProduct = __name((r) => {
    this.updateImage();
  }, "onSelectProduct");
  onApproveNameResult = __name((r) => {
    if (!this._nameApprovalPending) return;
    this._nameApprovalPending = false;
    let nameValidationInfo = r.nameValidationInfo;
    switch ((r.result !== 0 && this._catalog?.purchaseWillBeGift(false), r.result)) {
      case 1:
        this.showPurchaseErrorAlert("long", nameValidationInfo);
        return;
      case 2:
        this.showPurchaseErrorAlert("short", nameValidationInfo);
        return;
      case 3:
        this.showPurchaseErrorAlert("chars", nameValidationInfo);
        return;
      case 4:
        this.showPurchaseErrorAlert("bobba", nameValidationInfo);
        return;
    }
    let purchaseParameters = this.getPurchaseParameters();
    if (purchaseParameters !== "") {
      this._catalog?.showPurchaseConfirmation(
        this._offers?.getWithIndex(0) ?? null,
        this.page?.pageId ?? -1,
        purchaseParameters,
        1,
        null,
        null,
        true,
        null,
        this.getPetImage(),
      );
    }
  }, "onApproveNameResult");
  constructErrorMessage(r, t) {
    let localization = this._catalog?.localization;
    if (localization == null) return "";
    let s = `catalog.alert.petname.${r}`;
    let o = `${s}.additionalInfo`;
    localization.registerParameter(o, "additional_info", t ?? "");
    let d = localization.getLocalization(s);
    let localization2 = localization.getLocalization(o);
    if ((t?.length ?? 0) > 0 && (localization2?.length ?? 0) > 0) {
      d = localization2;
    }
    return d;
  }
  onSellablePetPalettes = __name((r) => {
    if (r.productCode === this._selectedProductCode) {
      this._availablePalettes = this.parseSellablePalettes(r.sellablePalettes);
      this.initializePaletteSelection();
      this.selectedPalette(0);
      this.updateImage();
    }
  }, "onSellablePetPalettes");
  parseSellablePalettes(r) {
    if (r == null) return null;
    let t = [];
    for (let i of r)
      if (i.type === this._petTypeIndex && i.sellable) {
        t.push(i);
      }
    return t;
  }
  getPetImage() {
    if (
      (this._offers?.getWithIndex(0) ?? null) == null ||
      this._selectedPaletteIndex < 0 ||
      this._availablePalettes == null
    )
      return null;
    let t = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    if (t == null) return null;
    let roomEngine = this._catalog?.roomEngine ?? null;
    if (roomEngine == null) return null;
    let petTypeIndex = this._petTypeIndex;
    let paletteId = t.paletteId;
    let d = 16777215;
    let f =
      NewPetsCatalogWidget.NORMAL_SIZE_PETS.indexOf(petTypeIndex) === -1
        ? new Vector3d(135, 0, 0)
        : new Vector3d(90, 0, 0);
    let l = [];
    if (petTypeIndex === 15) {
      let petLayerIdForTag = roomEngine.getPetLayerIdForTag(petTypeIndex, "hair");
      let petLayerIdForTag2 = roomEngine.getPetLayerIdForTag(petTypeIndex, "tail");
      let petDefaultPalette = roomEngine.getPetDefaultPalette(petTypeIndex, "hair");
      let petDefaultPalette2 = roomEngine.getPetDefaultPalette(petTypeIndex, "tail");
      let v = petDefaultPalette != null ? parseInt(petDefaultPalette.id, 10) : -1;
      let w = petDefaultPalette2 != null ? parseInt(petDefaultPalette2.id, 10) : -1;
      l = [new PetCustomPart(petLayerIdForTag, -1, v), new PetCustomPart(petLayerIdForTag2, -1, w)];
    }
    let petImage = roomEngine.getPetImage(petTypeIndex, paletteId, d, f, 64, this, true, 0, l);
    return petImage != null ? ((this._imageResultId = petImage.id), petImage.data) : null;
  }
  updateImage() {
    let withIndex = this._offers?.getWithIndex(0) ?? null;
    if (withIndex == null || this._selectedPaletteIndex < 0) return;
    let petImage = this.getPetImage();
    if (petImage != null) {
      this.setPreviewImage(petImage, true);
    }
    let childByName = this.window?.findChildByName("ctlg_teaserimg_1") ?? null;
    if (this._catalog != null && this._window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        withIndex,
        this._window,
        this._priceOnProductWindow,
        childByName,
        -6,
        false,
        6,
      );
    }
    let childByName2 = this._window?.findChildByName("pet_breed_text");
    if (childByName2 != null) {
      childByName2.caption = this.getPetLocalization();
    }
  }
  getPurchaseParameters() {
    let caption = this._inputField?.caption ?? "";
    if (caption.length === 0) {
      this._catalog?.windowManager.alert(
        "${catalog.alert.purchaseerror.title}",
        "${catalog.alert.petname.empty}",
        0,
        (i, s) => {
          i.dispose();
        },
      );
      return "";
    }
    if (this._selectedPaletteIndex < 0 || this._availablePalettes == null) return "";
    let t = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    return t == null
      ? ""
      : `${caption}
${t.paletteId}
${this.addZeroPadding("FFFFFF", 6)}`;
  }
  setPreviewImage(bitmapData, t) {
    if (this.window == null || this.window.disposed) {
      bitmapData?.dispose();
      return;
    }
    let i = bitmapData;
    let s = t;
    if (i == null) {
      i = new BitmapData(1, 1);
      s = true;
    }
    let childByName = this.window.findChildByName("ctlg_teaserimg_1");
    if (childByName != null) {
      if (childByName.bitmap == null) {
        childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 16777215);
      }
      childByName.bitmap.fillRect(childByName.bitmap.rect, 16777215);
      let d = 1;
      if (NewPetsCatalogWidget.NORMAL_SIZE_PETS.indexOf(this._petTypeIndex) === -1) {
        d = 2;
      }
      let bitmapData = new BitmapData(i.width * d, i.height * d, true, 16777215);
      bitmapData.draw(i, new FlashMatrix(d, 0, 0, d));
      let flashPoint = new FlashPoint(
        (childByName.width - bitmapData.width) / 2,
        (childByName.height - bitmapData.height) / 2,
      );
      childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
      childByName.invalidate();
      bitmapData.dispose();
    }
    if (s) {
      i.dispose();
    }
  }
  getPetTypeIndexFromProduct(r) {
    if (r.length === 0) return 0;
    let t = 0;
    for (t = r.length - 1; t >= 0 && !Number.isNaN(parseInt(r.charAt(t), 10)); t--);
    return t > 0 ? parseInt(r.substring(t + 1), 10) : -1;
  }
  getRaceLocalizationKey(r, t) {
    return `pet.breed.${r}.${t}`;
  }
  addZeroPadding(r, t) {
    let i = r;
    for (; i.length < t;) i = `0${i}`;
    return i;
  }
  updateAvailablePalettes(r) {
    if (this._availablePalettes == null) {
      this._availablePalettes = this.parseSellablePalettes(this._catalog?.getSellablePetPalettes(r) ?? null);
    }
  }
  showPurchaseErrorAlert(r, t) {
    this._catalog?.windowManager.alert(
      "${catalog.alert.purchaseerror.title}",
      this.constructErrorMessage(r, t),
      0,
      (i, s) => {
        i.dispose();
      },
    );
  }
};
