var NewPetsCatalogWidget = class NewPetsCatalogWidget extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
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
    let firstOffer = this.page?.offers[0];
    return firstOffer == null ||
      ((this._petTypeIndex = this.getPetTypeIndexFromProduct(firstOffer.localizationId)), this._petTypeIndex < 8)
      ? false
      : ((this._selectedProductCode = firstOffer.localizationId),
        this.updateAvailablePalettes(firstOffer.localizationId),
        (this._selectedPaletteIndex = (this._availablePalettes?.length ?? 0) > 0 ? 0 : -1),
        this._offers.add(this._petTypeIndex, firstOffer),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.APPROVE_NAME_RESULT, this.onApproveNameResult),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELLABLE_PET_PALETTES, this.onSellablePetPalettes),
        true);
  }
  imageReady(callbackId, bitmapData) {
    if (!this.disposed) {
      if (callbackId === this._imageResultId) {
        this.setPreviewImage(bitmapData, true);
        this.onWidgetsInitialized();
      }
    }
  }
  imageFailed(callbackId) {}
  onWidgetsInitialized = __name((event = null) => {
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
    let colourGroups = [];
    for (
      let paletteIndex = 0;
      paletteIndex < NewPetsCatalogWidget.MAX_PALETTES && paletteIndex < this._availablePalettes.length;
      paletteIndex++
    ) {
      let palette = this._availablePalettes[paletteIndex];
      if (palette == null) continue;
      let petColor = this._catalog?.roomEngine?.getPetColor(this._petTypeIndex, palette.paletteId);
      if (petColor != null) {
        if (petColor.primaryColor === petColor.secondaryColor) {
          colourGroups.push([petColor.primaryColor]);
        } else {
          colourGroups.push([petColor.primaryColor, petColor.secondaryColor]);
        }
      }
    }
    // patch 025-pet-colour-bar-only-with-colours
    let colourGrid = this.window?.parent?.findChildByName("colourGridWidget");
    if (colourGrid != null) colourGrid.visible = colourGroups.length > 1;
    // end patch 025-pet-colour-bar-only-with-colours
    this.events?.dispatchEvent?.(
      new CatalogWidgetMultiColoursEvent(colourGroups, "ctlg_clr_27x22_1", "ctlg_clr_27x22_2", "ctlg_clr_27x22_3"),
    );
  }
  onColourIndex = __name((event) => {
    this.selectedPalette(event.index);
  }, "onColourIndex");
  selectedPalette(index) {
    if ((this._availablePalettes?.length ?? 0) === 0) return;
    let paletteIndex = index;
    if (paletteIndex < 0 || paletteIndex >= (this._availablePalettes?.length ?? 0)) {
      paletteIndex = 0;
    }
    this._selectedPaletteIndex = paletteIndex;
    this.updateImage();
  }
  getPetLocalization() {
    if (this._selectedPaletteIndex < 0 || this._availablePalettes == null) return "";
    let palette = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    if (palette == null) return "";
    let raceLocalizationKey = this.getRaceLocalizationKey(this._petTypeIndex, palette.breedId);
    return (
      this._catalog?.localization?.getLocalization(raceLocalizationKey, raceLocalizationKey) ?? raceLocalizationKey
    );
  }
  onPurchase = __name((event) => {
    if (!(this._nameApprovalPending || this.getPurchaseParameters() === "")) {
      this._nameApprovalPending = true;
      this._catalog?.approveName(this._inputField?.caption ?? "", 1);
    }
  }, "onPurchase");
  onSelectProduct = __name((event) => {
    this.updateImage();
  }, "onSelectProduct");
  onApproveNameResult = __name((event) => {
    if (!this._nameApprovalPending) return;
    this._nameApprovalPending = false;
    let nameValidationInfo = event.nameValidationInfo;
    switch ((event.result !== 0 && this._catalog?.purchaseWillBeGift(false), event.result)) {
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
  constructErrorMessage(errorType, additionalInfo) {
    let localization = this._catalog?.localization;
    if (localization == null) return "";
    let messageKey = `catalog.alert.petname.${errorType}`;
    let additionalInfoKey = `${messageKey}.additionalInfo`;
    localization.registerParameter(additionalInfoKey, "additional_info", additionalInfo ?? "");
    let message = localization.getLocalization(messageKey);
    let additionalInfoMessage = localization.getLocalization(additionalInfoKey);
    if ((additionalInfo?.length ?? 0) > 0 && (additionalInfoMessage?.length ?? 0) > 0) {
      message = additionalInfoMessage;
    }
    return message;
  }
  onSellablePetPalettes = __name((event) => {
    if (event.productCode === this._selectedProductCode) {
      this._availablePalettes = this.parseSellablePalettes(event.sellablePalettes);
      this.initializePaletteSelection();
      this.selectedPalette(0);
      this.updateImage();
    }
  }, "onSellablePetPalettes");
  parseSellablePalettes(palettes) {
    if (palettes == null) return null;
    let sellablePalettes = [];
    for (let palette of palettes)
      if (palette.type === this._petTypeIndex && palette.sellable) {
        sellablePalettes.push(palette);
      }
    return sellablePalettes;
  }
  getPetImage() {
    if (
      (this._offers?.getWithIndex(0) ?? null) == null ||
      this._selectedPaletteIndex < 0 ||
      this._availablePalettes == null
    )
      return null;
    let palette = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    if (palette == null) return null;
    let roomEngine = this._catalog?.roomEngine ?? null;
    if (roomEngine == null) return null;
    let petTypeIndex = this._petTypeIndex;
    let paletteId = palette.paletteId;
    let color = 16777215;
    let direction =
      NewPetsCatalogWidget.NORMAL_SIZE_PETS.indexOf(petTypeIndex) === -1
        ? new Vector3d(135, 0, 0)
        : new Vector3d(90, 0, 0);
    let customParts = [];
    if (petTypeIndex === 15) {
      let petLayerIdForTag = roomEngine.getPetLayerIdForTag(petTypeIndex, "hair");
      let tailLayerId = roomEngine.getPetLayerIdForTag(petTypeIndex, "tail");
      let petDefaultPalette = roomEngine.getPetDefaultPalette(petTypeIndex, "hair");
      let tailDefaultPalette = roomEngine.getPetDefaultPalette(petTypeIndex, "tail");
      let hairPaletteId = petDefaultPalette != null ? parseInt(petDefaultPalette.id, 10) : -1;
      let tailPaletteId = tailDefaultPalette != null ? parseInt(tailDefaultPalette.id, 10) : -1;
      customParts = [
        new PetCustomPart(petLayerIdForTag, -1, hairPaletteId),
        new PetCustomPart(tailLayerId, -1, tailPaletteId),
      ];
    }
    let petImage = roomEngine.getPetImage(petTypeIndex, paletteId, color, direction, 64, this, true, 0, customParts);
    return petImage != null ? ((this._imageResultId = petImage.id), petImage.data) : null;
  }
  updateImage() {
    let withIndex = this._offers?.getWithIndex(0) ?? null;
    if (withIndex == null || this._selectedPaletteIndex < 0) return;
    let petImage = this.getPetImage();
    if (petImage != null) {
      this.setPreviewImage(petImage, true);
    }
    let ctlgTeaserimg1 = this.window?.findChildByName("ctlg_teaserimg_1") ?? null;
    if (this._catalog != null && this._window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        withIndex,
        this._window,
        this._priceOnProductWindow,
        ctlgTeaserimg1,
        -6,
        false,
        6,
      );
    }
    let petBreedText = this._window?.findChildByName("pet_breed_text");
    if (petBreedText != null) {
      petBreedText.caption = this.getPetLocalization();
    }
  }
  getPurchaseParameters() {
    let caption = this._inputField?.caption ?? "";
    if (caption.length === 0) {
      this._catalog?.windowManager.alert(
        "${catalog.alert.purchaseerror.title}",
        "${catalog.alert.petname.empty}",
        0,
        (dialog, event) => {
          dialog.dispose();
        },
      );
      return "";
    }
    if (this._selectedPaletteIndex < 0 || this._availablePalettes == null) return "";
    let palette = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    return palette == null
      ? ""
      : `${caption}
${palette.paletteId}
${this.addZeroPadding("FFFFFF", 6)}`;
  }
  setPreviewImage(bitmapData, disposeImage) {
    if (this.window == null || this.window.disposed) {
      bitmapData?.dispose();
      return;
    }
    let image = bitmapData;
    let disposeAfterDraw = disposeImage;
    if (image == null) {
      image = new BitmapData(1, 1);
      disposeAfterDraw = true;
    }
    let ctlgTeaserimg1 = this.window.findChildByName("ctlg_teaserimg_1");
    if (ctlgTeaserimg1 != null) {
      if (ctlgTeaserimg1.bitmap == null) {
        ctlgTeaserimg1.bitmap = new BitmapData(ctlgTeaserimg1.width, ctlgTeaserimg1.height, true, 16777215);
      }
      ctlgTeaserimg1.bitmap.fillRect(ctlgTeaserimg1.bitmap.rect, 16777215);
      let scale = 1;
      if (NewPetsCatalogWidget.NORMAL_SIZE_PETS.indexOf(this._petTypeIndex) === -1) {
        scale = 2;
      }
      let bitmapData = new BitmapData(image.width * scale, image.height * scale, true, 16777215);
      bitmapData.draw(image, new FlashMatrix(scale, 0, 0, scale));
      let flashPoint = new FlashPoint(
        (ctlgTeaserimg1.width - bitmapData.width) / 2,
        (ctlgTeaserimg1.height - bitmapData.height) / 2,
      );
      ctlgTeaserimg1.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
      ctlgTeaserimg1.invalidate();
      bitmapData.dispose();
    }
    if (disposeAfterDraw) {
      image.dispose();
    }
  }
  getPetTypeIndexFromProduct(productCode) {
    if (productCode.length === 0) return 0;
    let digitStart = 0;
    for (
      digitStart = productCode.length - 1;
      digitStart >= 0 && !Number.isNaN(parseInt(productCode.charAt(digitStart), 10));
      digitStart--
    );
    return digitStart > 0 ? parseInt(productCode.substring(digitStart + 1), 10) : -1;
  }
  getRaceLocalizationKey(petTypeIndex, breedId) {
    return `pet.breed.${petTypeIndex}.${breedId}`;
  }
  addZeroPadding(text, length) {
    let padded = text;
    for (; padded.length < length;) padded = `0${padded}`;
    return padded;
  }
  updateAvailablePalettes(productCode) {
    if (this._availablePalettes == null) {
      this._availablePalettes = this.parseSellablePalettes(this._catalog?.getSellablePetPalettes(productCode) ?? null);
    }
  }
  showPurchaseErrorAlert(errorType, additionalInfo) {
    this._catalog?.windowManager.alert(
      "${catalog.alert.purchaseerror.title}",
      this.constructErrorMessage(errorType, additionalInfo),
      0,
      (dialog, event) => {
        dialog.dispose();
      },
    );
  }
};
