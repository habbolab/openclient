var PetsCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "PetsCatalogWidget");
  }
  _offers = null;
  _petTypeIndex = -1;
  _selectedPaletteIndex = 0;
  _selectedColorIndex = 0;
  _selectedProductCode = "";
  _nameApprovalPending = false;
  _availablePalettes = null;
  _availableColors = [];
  _isWidgetDisposed = false;
  _priceOnProductWindow = null;
  _imageResultId = -1;
  _inputField = null;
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
      this._availableColors = [];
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
      ((this._petTypeIndex = this.getPetTypeIndexFromProduct(firstOffer.localizationId)), this._petTypeIndex >= 8)
      ? false
      : (this.updateAvailablePalettes(firstOffer.localizationId),
        (this._selectedProductCode = firstOffer.localizationId),
        this.updateAvailableColors(),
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
  updateAvailableColors() {
    this._availableColors = [];
    if (this._petTypeIndex === 0 || this._petTypeIndex === 1) {
      this._availableColors = [
        16743226, 16750435, 16764339, 16094464, 16498012, 16704690, 15586304, 16115545, 16513201, 8694111, 11585939,
        14413767, 6664599, 9553845, 12971486, 8358322, 10002885, 13292268, 10780600, 12623573, 14403561, 12418717,
        14327229, 15517403, 14515069, 15764368, 16366271, 11250603, 13948116, 16777215, 14256481, 14656129, 15848130,
        14005087, 14337152, 15918540, 15118118, 15531929, 9764857, 11258085,
      ];
    } else {
      if (this._petTypeIndex === 2) {
        this._availableColors = [
          16579283, 15378351, 8830016, 15257125, 9340985, 8949607, 6198292, 8703620, 9889626, 8972045, 12161285,
          13162269, 8620113, 12616503, 8628101, 13827840, 9764857,
        ];
      } else {
        if (this._petTypeIndex === 3 || this._petTypeIndex === 5) {
          this._availableColors = [16777215, 15658734, 14540253];
        } else {
          if (this._petTypeIndex === 4) {
            this._availableColors = [16777215, 16053490, 15464440, 16248792, 15396319, 15007487];
          } else {
            if (this._petTypeIndex === 6) {
              this._availableColors = [16777215, 15658734, 14540253, 16767177, 16770205, 16751331];
            } else {
              if (this._petTypeIndex === 7) {
                this._availableColors = [13421772, 11447982, 16751331, 10149119, 16763290, 16743786];
              }
            }
          }
        }
      }
    }
  }
  onWidgetsInitialized = __name((event = null) => {
    if (this._isWidgetDisposed) return;
    this.events?.dispatchEvent?.(new CatalogWidgetPurchaseOverrideEvent(this.onPurchase));
    let withIndex = this._offers?.getWithIndex(0) ?? null;
    if (withIndex != null) {
      this.events?.dispatchEvent?.(new SelectProductEvent(withIndex));
    }
    this.events?.dispatchEvent?.(
      new CatalogWidgetColoursEvent(
        this._availableColors.slice(),
        "ctlg_clr_27x22_1",
        "ctlg_clr_27x22_2",
        "ctlg_clr_27x22_3",
      ),
    );
  }, "onWidgetsInitialized");
  onPurchase = __name((event) => {
    if (!(this._nameApprovalPending || this.getPurchaseParameters() === "")) {
      this._nameApprovalPending = true;
      this._catalog?.approveName(this._inputField?.caption ?? "", 1);
    }
  }, "onPurchase");
  onDropMenuEvent = __name((event, dropMenu) => {
    if (event.type !== WindowEvent.WINDOW_EVENT_SELECTED) return;
    let selection = dropMenu?.selection ?? -1;
    if (!(this._availablePalettes == null || selection < 0 || selection >= this._availablePalettes.length)) {
      this._selectedPaletteIndex = selection;
      this.updateImage();
    }
  }, "onDropMenuEvent");
  onSelectProduct = __name((event) => {
    this.updateImage();
  }, "onSelectProduct");
  onColourIndex = __name((event) => {
    this._selectedColorIndex = event.index;
    if (this._selectedColorIndex < 0 || this._selectedColorIndex >= this._availableColors.length) {
      this._selectedColorIndex = 0;
    }
    this.updateImage();
  }, "onColourIndex");
  onApproveNameResult = __name((event) => {
    if (this._nameApprovalPending === false) return;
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
  onSellablePetPalettes = __name((event) => {
    if (event.productCode === this._selectedProductCode) {
      this._availablePalettes = this.parseSellablePalettes(event.sellablePalettes);
      this._selectedPaletteIndex = 0;
      this.updatePaletteSelections();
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
  updatePaletteSelections() {
    let localization = this._catalog?.localization;
    let raceNames = [];
    for (let palette of this._availablePalettes ?? [])
      raceNames.push(
        localization?.getLocalization(
          this.getRaceLocalizationKey(this._petTypeIndex, palette.breedId),
          this.getRaceLocalizationKey(this._petTypeIndex, palette.breedId),
        ) ?? this.getRaceLocalizationKey(this._petTypeIndex, palette.breedId),
      );
    let typeDropMenu = this.window?.findChildByName("type_drop_menu");
    if (typeDropMenu != null) {
      if (raceNames.length > 1) {
        typeDropMenu.populate(raceNames);
        typeDropMenu.selection = 0;
        typeDropMenu.procedure = this.onDropMenuEvent;
        typeDropMenu.visible = true;
      } else {
        typeDropMenu.visible = false;
      }
      this.updateImage();
    }
  }
  getPetImage() {
    if (
      (this._offers?.getWithIndex(0) ?? null) == null ||
      this._availablePalettes == null ||
      this._selectedPaletteIndex >= this._availablePalettes.length
    )
      return null;
    let color = 16777215;
    if (this._selectedColorIndex >= 0 && this._selectedColorIndex < this._availableColors.length) {
      color = this._availableColors[this._selectedColorIndex] ?? color;
    }
    let palette = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    if (palette == null) return null;
    let petImage =
      this._catalog?.roomEngine?.getPetImage(
        this._petTypeIndex,
        palette.paletteId,
        color,
        new Vector3d(90, 0, 0),
        64,
        this,
      ) ?? null;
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
    if (
      this._availablePalettes == null ||
      this._selectedPaletteIndex >= this._availablePalettes.length ||
      this._selectedColorIndex >= this._availableColors.length
    )
      return "";
    let color = this._availableColors[this._selectedColorIndex] ?? 16777215;
    let palette = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    return palette == null
      ? ""
      : `${caption}
${palette.paletteId}
${this.addZeroPadding(color.toString(16).toUpperCase(), 6)}`;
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
      let scale = 2;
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
      this._selectedPaletteIndex = 0;
      if (this._availablePalettes != null) {
        this.updatePaletteSelections();
      }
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
  constructErrorMessage(errorType, additionalInfo) {
    let localization = this._catalog?.localization;
    if (localization == null) return "";
    let messageKey = `catalog.alert.petname.${errorType}`;
    let additionalInfoKey = `${messageKey}.additionalInfo`;
    localization.registerParameter(additionalInfoKey, "additional_info", additionalInfo ?? "");
    let message = localization.getLocalization(messageKey);
    let additionalInfoText = localization.getLocalization(additionalInfoKey);
    if ((additionalInfo?.length ?? 0) > 0 && (additionalInfoText?.length ?? 0) > 0) {
      message = additionalInfoText;
    }
    return message;
  }
};
