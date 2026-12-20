var PetsCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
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
    let t = this.page?.offers[0];
    return t == null ||
      ((this._petTypeIndex = this.getPetTypeIndexFromProduct(t.localizationId)), this._petTypeIndex >= 8)
      ? false
      : (this.updateAvailablePalettes(t.localizationId),
        (this._selectedProductCode = t.localizationId),
        this.updateAvailableColors(),
        this._offers.add(this._petTypeIndex, t),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.APPROVE_NAME_RESULT, this.onApproveNameResult),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized),
        this.events?.addEventListener?.(CatalogWidgetEventEnum.SELLABLE_PET_PALETTES, this.onSellablePetPalettes),
        true);
  }
  imageReady(t, bitmapData) {
    if (!this.disposed) {
      if (t === this._imageResultId) {
        this.setPreviewImage(bitmapData, true);
        this.onWidgetsInitialized();
      }
    }
  }
  imageFailed(t) {}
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
  onWidgetsInitialized = __name((t = null) => {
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
  onPurchase = __name((t) => {
    if (!(this._nameApprovalPending || this.getPurchaseParameters() === "")) {
      this._nameApprovalPending = true;
      this._catalog?.approveName(this._inputField?.caption ?? "", 1);
    }
  }, "onPurchase");
  onDropMenuEvent = __name((t, r) => {
    if (t.type !== WindowEvent.WINDOW_EVENT_SELECTED) return;
    let selection = r?.selection ?? -1;
    if (!(this._availablePalettes == null || selection < 0 || selection >= this._availablePalettes.length)) {
      this._selectedPaletteIndex = selection;
      this.updateImage();
    }
  }, "onDropMenuEvent");
  onSelectProduct = __name((t) => {
    this.updateImage();
  }, "onSelectProduct");
  onColourIndex = __name((t) => {
    this._selectedColorIndex = t.index;
    if (this._selectedColorIndex < 0 || this._selectedColorIndex >= this._availableColors.length) {
      this._selectedColorIndex = 0;
    }
    this.updateImage();
  }, "onColourIndex");
  onApproveNameResult = __name((t) => {
    if (this._nameApprovalPending === false) return;
    this._nameApprovalPending = false;
    let nameValidationInfo = t.nameValidationInfo;
    switch ((t.result !== 0 && this._catalog?.purchaseWillBeGift(false), t.result)) {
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
  onSellablePetPalettes = __name((t) => {
    if (t.productCode === this._selectedProductCode) {
      this._availablePalettes = this.parseSellablePalettes(t.sellablePalettes);
      this._selectedPaletteIndex = 0;
      this.updatePaletteSelections();
    }
  }, "onSellablePetPalettes");
  parseSellablePalettes(t) {
    if (t == null) return null;
    let r = [];
    for (let a of t)
      if (a.type === this._petTypeIndex && a.sellable) {
        r.push(a);
      }
    return r;
  }
  updatePaletteSelections() {
    let localization = this._catalog?.localization;
    let r = [];
    for (let s of this._availablePalettes ?? [])
      r.push(
        localization?.getLocalization(
          this.getRaceLocalizationKey(this._petTypeIndex, s.breedId),
          this.getRaceLocalizationKey(this._petTypeIndex, s.breedId),
        ) ?? this.getRaceLocalizationKey(this._petTypeIndex, s.breedId),
      );
    let childByName = this.window?.findChildByName("type_drop_menu");
    if (childByName != null) {
      if (r.length > 1) {
        childByName.populate(r);
        childByName.selection = 0;
        childByName.procedure = this.onDropMenuEvent;
        childByName.visible = true;
      } else {
        childByName.visible = false;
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
    let r = 16777215;
    if (this._selectedColorIndex >= 0 && this._selectedColorIndex < this._availableColors.length) {
      r = this._availableColors[this._selectedColorIndex] ?? r;
    }
    let a = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    if (a == null) return null;
    let petImage =
      this._catalog?.roomEngine?.getPetImage(this._petTypeIndex, a.paletteId, r, new Vector3d(90, 0, 0), 64, this) ??
      null;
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
  }
  getPurchaseParameters() {
    let caption = this._inputField?.caption ?? "";
    if (caption.length === 0) {
      this._catalog?.windowManager.alert(
        "${catalog.alert.purchaseerror.title}",
        "${catalog.alert.petname.empty}",
        0,
        (s, o) => {
          s.dispose();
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
    let r = this._availableColors[this._selectedColorIndex] ?? 16777215;
    let a = this._availablePalettes[this._selectedPaletteIndex] ?? null;
    return a == null
      ? ""
      : `${caption}
${a.paletteId}
${this.addZeroPadding(r.toString(16).toUpperCase(), 6)}`;
  }
  setPreviewImage(bitmapData, r) {
    if (this.window == null || this.window.disposed) {
      bitmapData?.dispose();
      return;
    }
    let a = bitmapData;
    let s = r;
    if (a == null) {
      a = new BitmapData(1, 1);
      s = true;
    }
    let childByName = this.window.findChildByName("ctlg_teaserimg_1");
    if (childByName != null) {
      if (childByName.bitmap == null) {
        childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 16777215);
      }
      childByName.bitmap.fillRect(childByName.bitmap.rect, 16777215);
      let d = 2;
      let bitmapData = new BitmapData(a.width * d, a.height * d, true, 16777215);
      bitmapData.draw(a, new FlashMatrix(d, 0, 0, d));
      let flashPoint = new FlashPoint(
        (childByName.width - bitmapData.width) / 2,
        (childByName.height - bitmapData.height) / 2,
      );
      childByName.bitmap.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
      childByName.invalidate();
      bitmapData.dispose();
    }
    if (s) {
      a.dispose();
    }
  }
  getPetTypeIndexFromProduct(t) {
    if (t.length === 0) return 0;
    let r = 0;
    for (r = t.length - 1; r >= 0 && !Number.isNaN(parseInt(t.charAt(r), 10)); r--);
    return r > 0 ? parseInt(t.substring(r + 1), 10) : -1;
  }
  getRaceLocalizationKey(t, r) {
    return `pet.breed.${t}.${r}`;
  }
  addZeroPadding(t, r) {
    let a = t;
    for (; a.length < r;) a = `0${a}`;
    return a;
  }
  updateAvailablePalettes(t) {
    if (this._availablePalettes == null) {
      this._availablePalettes = this.parseSellablePalettes(this._catalog?.getSellablePetPalettes(t) ?? null);
      this._selectedPaletteIndex = 0;
      if (this._availablePalettes != null) {
        this.updatePaletteSelections();
      }
    }
  }
  showPurchaseErrorAlert(t, r) {
    this._catalog?.windowManager.alert(
      "${catalog.alert.purchaseerror.title}",
      this.constructErrorMessage(t, r),
      0,
      (a, s) => {
        a.dispose();
      },
    );
  }
  constructErrorMessage(t, r) {
    let localization = this._catalog?.localization;
    if (localization == null) return "";
    let s = `catalog.alert.petname.${t}`;
    let o = `${s}.additionalInfo`;
    localization.registerParameter(o, "additional_info", r ?? "");
    let d = localization.getLocalization(s);
    let localization2 = localization.getLocalization(o);
    if ((r?.length ?? 0) > 0 && (localization2?.length ?? 0) > 0) {
      d = localization2;
    }
    return d;
  }
};
