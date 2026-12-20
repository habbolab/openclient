var PetPreviewCatalogWidget = class PetPreviewCatalogWidget extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "PetPreviewCatalogWidget");
  }
  static DEFAULT_PET_TYPE = 15;
  static DEFAULT_BREED = 1;
  static COLOR = 16777215;
  static PALETTE_ID = 2;
  static DEFAULT_PART_ID = -1;
  _productName = null;
  _productDescription = null;
  _teaserImage = null;
  _teaserImagePosition = new FlashPoint();
  _previewCallbackId = 0;
  _gridItemLayout = null;
  _priceOnProductWindow = null;
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    this._catalog = null;
    this._priceOnProductWindow = null;
    this._productName = null;
    this._productDescription = null;
    this._teaserImage = null;
    this._gridItemLayout = null;
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this._productName = this._window?.findChildByName("ctlg_product_name") ?? null;
    this._productDescription = this._window?.findChildByName("ctlg_description") ?? null;
    this._teaserImage = this._window?.findChildByName("ctlg_teaserimg_1");
    if (this._productName != null) {
      this._productName.caption = "";
    }
    if (this._productDescription != null) {
      this._productDescription.caption = "";
    }
    if (this._teaserImage != null) {
      this._teaserImagePosition = new FlashPoint(this._teaserImage.x, this._teaserImage.y);
    }
    let catalog = this.page?.viewer.catalog;
    let assetByName = catalog?.assets.getAssetByName("gridItem");
    this._gridItemLayout = assetByName?.content ?? null;
    let petImage =
      catalog?.roomEngine?.getPetImage(
        PetPreviewCatalogWidget.DEFAULT_PET_TYPE,
        PetPreviewCatalogWidget.PALETTE_ID,
        PetPreviewCatalogWidget.COLOR,
        new Vector3d(90, 0, 0),
        64,
        this,
        true,
        0,
      ) ?? null;
    if (petImage != null) {
      this.setPreviewImage(petImage.data, true, new FlashPoint(0, 0));
      this._previewCallbackId = petImage.id;
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    return true;
  }
  imageReady(callbackId, bitmapData) {
    if (!(this.disposed || this.page?.offers == null)) {
      if (this._previewCallbackId === callbackId) {
        this.setPreviewImage(bitmapData, true);
        this._previewCallbackId = 0;
        return;
      }
      for (let pageOffer of this.page.offers) {
        let offer = pageOffer;
        if (offer.previewCallbackId === callbackId) {
          this.setPreviewImage(bitmapData, true);
          offer.previewCallbackId = 0;
          break;
        }
      }
    }
  }
  imageFailed(callbackId) {}
  onPreviewProduct = __name((event) => {
    let offer = event.offer;
    let productData = this.page?.viewer.catalog.getProductData(offer.localizationId);
    let productName = productData != null ? `\${${productData.name}}` : `\${${offer.localizationId}}`;
    let productDescription = productData != null ? `\${${productData.description}}` : `\${${offer.localizationId}}`;
    if (this._productName != null) {
      this._productName.caption = productName;
    }
    if (this._productDescription != null) {
      this._productDescription.caption = productDescription;
      this._productDescription.y =
        (this._productName?.y ?? this._productDescription.y) + (this._productName?.height ?? 0) + 5;
    }
    if (this._catalog != null && this._window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        offer,
        this._window,
        this._priceOnProductWindow,
        this._teaserImage,
        -6,
        true,
        6,
      );
    }
    let previewImage = null;
    let flashPoint = new FlashPoint(0, 0);
    if (ProductImageConfiguration.hasProductImage(offer.localizationId)) {
      previewImage = this.getProductImageAsset(ProductImageConfiguration.PRODUCT_IMAGES[offer.localizationId]);
    } else {
      previewImage = this.getOfferPreview(offer);
    }
    this.setPreviewImage(previewImage, true, flashPoint);
    this._window?.invalidate();
  }, "onPreviewProduct");
  getOfferPreview(offer) {
    let roomEngine = this.page?.viewer.catalog?.roomEngine ?? null;
    let product = offer.product;
    let furnitureData = product?.furnitureData;
    if (product == null || furnitureData == null || furnitureData.customParams == null || roomEngine == null)
      return null;
    let customParams = furnitureData.customParams.split(" ");
    if (customParams.length < 1) return null;
    let petType = parseInt(customParams[0] ?? "0", 10);
    let petImage = null;
    switch (furnitureData.category) {
      case FurniCategory.PET_SHAMPOO: {
        if (customParams.length < 2) break;
        let l = customParams[1] ?? "";
        let petColorsByTag = roomEngine.getPetColorsByTag(petType, l);
        let _ = -1;
        for (let petColor of petColorsByTag)
          if (petColor.breed === PetPreviewCatalogWidget.DEFAULT_BREED) {
            _ = parseInt(petColor.id, 10);
            break;
          }
        let u = [];
        if (petType === PetTypeEnum.HORSE) {
          let petDefaultPalette = roomEngine.getPetDefaultPalette(petType, "hair");
          let petDefaultPalette2 = roomEngine.getPetDefaultPalette(petType, "tail");
          let hairPaletteId = petDefaultPalette != null ? parseInt(petDefaultPalette.id, 10) : -1;
          let tailPaletteId = petDefaultPalette2 != null ? parseInt(petDefaultPalette2.id, 10) : -1;
          u = [new PetCustomPart(2, -1, hairPaletteId), new PetCustomPart(3, -1, tailPaletteId)];
        }
        petImage = roomEngine.getPetImage(
          petType,
          _,
          PetPreviewCatalogWidget.COLOR,
          new Vector3d(90, 0, 0),
          64,
          this,
          true,
          0,
          u,
        );
        break;
      }
      case FurniCategory.PET_CUSTOM_PART: {
        if (customParams.length < 4) break;
        let l = (customParams[1] ?? "").split(",");
        let b = (customParams[2] ?? "").split(",");
        let _ = (customParams[3] ?? "").split(",");
        let u = [];
        for (let i = 0; i < l.length; i++)
          u.push(new PetCustomPart(parseInt(l[i] ?? "-1", 10), parseInt(b[i] ?? "-1", 10), parseInt(_[i] ?? "-1", 10)));
        petImage = roomEngine.getPetImage(
          petType,
          PetPreviewCatalogWidget.PALETTE_ID,
          PetPreviewCatalogWidget.COLOR,
          new Vector3d(90, 0, 0),
          64,
          this,
          true,
          0,
          u,
        );
        break;
      }
      case FurniCategory.PET_CUSTOM_PART_SHAMPOO: {
        if (customParams.length < 3) break;
        let l = (customParams[1] ?? "").split(",");
        let b = (customParams[2] ?? "").split(",");
        let _ = [];
        for (let i = 0; i < l.length; i++)
          _.push(
            new PetCustomPart(
              parseInt(l[i] ?? "-1", 10),
              PetPreviewCatalogWidget.DEFAULT_PART_ID,
              parseInt(b[i] ?? "-1", 10),
            ),
          );
        petImage = roomEngine.getPetImage(
          petType,
          PetPreviewCatalogWidget.PALETTE_ID,
          PetPreviewCatalogWidget.COLOR,
          new Vector3d(90, 0, 0),
          64,
          this,
          true,
          0,
          _,
        );
        break;
      }
      case FurniCategory.PET_SADDLE: {
        if (customParams.length < 4) break;
        let l = [
          new PetCustomPart(
            parseInt(customParams[1] ?? "-1", 10),
            parseInt(customParams[2] ?? "-1", 10),
            parseInt(customParams[3] ?? "-1", 10),
          ),
        ];
        petImage = roomEngine.getPetImage(
          petType,
          PetPreviewCatalogWidget.PALETTE_ID,
          PetPreviewCatalogWidget.COLOR,
          new Vector3d(90, 0, 0),
          64,
          this,
          true,
          0,
          l,
        );
        break;
      }
    }
    return petImage != null ? ((offer.previewCallbackId = petImage.id), petImage.data) : null;
  }
  getProductImageAsset(assetName) {
    return this.page?.viewer.catalog?.assets.getAssetByName(assetName)?.content ?? null;
  }
  setPreviewImage(bitmapData, disposeImage, offset = null) {
    if (this._teaserImage == null || this.window?.disposed) {
      bitmapData?.dispose();
      return;
    }
    let image = bitmapData;
    let disposeAfterDraw = disposeImage;
    if (image == null) {
      image = new BitmapData(1, 1);
      disposeAfterDraw = true;
    }
    if (this._teaserImage.bitmap == null) {
      this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
    }
    this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
    let flashPoint = new FlashPoint(
      (this._teaserImage.width - image.width) / 2,
      (this._teaserImage.height - image.height) / 2,
    );
    this._teaserImage.bitmap.copyPixels(image, image.rect, flashPoint, null, null, true);
    this._teaserImage.invalidate();
    this._teaserImage.x = this._teaserImagePosition.x;
    this._teaserImage.y = this._teaserImagePosition.y;
    if (offset != null) {
      this._teaserImage.x += offset.x;
      this._teaserImage.y += offset.y;
    }
    if (disposeAfterDraw) {
      image.dispose();
    }
  }
};
