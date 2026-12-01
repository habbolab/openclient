var PetPreviewCatalogWidget = class PetPreviewCatalogWidget extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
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
    let t = this.page?.viewer.catalog;
    let r = t?.assets.getAssetByName("gridItem");
    this._gridItemLayout = r?.content ?? null;
    let a =
      t?.roomEngine?.getPetImage(
        PetPreviewCatalogWidget.DEFAULT_PET_TYPE,
        PetPreviewCatalogWidget.PALETTE_ID,
        PetPreviewCatalogWidget.COLOR,
        new Vector3d(90, 0, 0),
        64,
        this,
        true,
        0,
      ) ?? null;
    if (a != null) {
      this.setPreviewImage(a.data, true, new FlashPoint(0, 0));
      this._previewCallbackId = a.id;
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    return true;
  }
  imageReady(t, r) {
    if (!(this.disposed || this.page?.offers == null)) {
      if (this._previewCallbackId === t) {
        this.setPreviewImage(r, true);
        this._previewCallbackId = 0;
        return;
      }
      for (let a of this.page.offers) {
        let s = a;
        if (s.previewCallbackId === t) {
          this.setPreviewImage(r, true);
          s.previewCallbackId = 0;
          break;
        }
      }
    }
  }
  imageFailed(t) {}
  onPreviewProduct = __name((t) => {
    let r = t.offer;
    let a = this.page?.viewer.catalog.getProductData(r.localizationId);
    let s = a != null ? `\${${a.name}}` : `\${${r.localizationId}}`;
    let o = a != null ? `\${${a.description}}` : `\${${r.localizationId}}`;
    if (this._productName != null) {
      this._productName.caption = s;
    }
    if (this._productDescription != null) {
      this._productDescription.caption = o;
      this._productDescription.y =
        (this._productName?.y ?? this._productDescription.y) + (this._productName?.height ?? 0) + 5;
    }
    if (this._catalog != null && this._window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        r,
        this._window,
        this._priceOnProductWindow,
        this._teaserImage,
        -6,
        true,
        6,
      );
    }
    let d = null;
    let c = new FlashPoint(0, 0);
    if (ProductImageConfiguration.hasProductImage(r.localizationId)) {
      d = this.getProductImageAsset(ProductImageConfiguration.PRODUCT_IMAGES[r.localizationId]);
    } else {
      d = this.getOfferPreview(r);
    }
    this.setPreviewImage(d, true, c);
    this._window?.invalidate();
  }, "onPreviewProduct");
  getOfferPreview(t) {
    let r = this.page?.viewer.catalog?.roomEngine ?? null;
    let a = t.product;
    let s = a?.furnitureData;
    if (a == null || s == null || s.customParams == null || r == null) return null;
    let d = s.customParams.split(" ");
    if (d.length < 1) return null;
    let c = parseInt(d[0] ?? "0", 10);
    let f = null;
    switch (s.category) {
      case FurniCategory.PET_SHAMPOO: {
        if (d.length < 2) break;
        let l = d[1] ?? "";
        let b = r.getPetColorsByTag(c, l);
        let _ = -1;
        for (let p of b)
          if (p.breed === PetPreviewCatalogWidget.DEFAULT_BREED) {
            _ = parseInt(p.id, 10);
            break;
          }
        let u = [];
        if (c === PetTypeEnum.HORSE) {
          let p = r.getPetDefaultPalette(c, "hair");
          let m = r.getPetDefaultPalette(c, "tail");
          let v = p != null ? parseInt(p.id, 10) : -1;
          let w = m != null ? parseInt(m.id, 10) : -1;
          u = [new PetCustomPart(2, -1, v), new PetCustomPart(3, -1, w)];
        }
        f = r.getPetImage(c, _, PetPreviewCatalogWidget.COLOR, new Vector3d(90, 0, 0), 64, this, true, 0, u);
        break;
      }
      case FurniCategory.PET_CUSTOM_PART: {
        if (d.length < 4) break;
        let l = (d[1] ?? "").split(",");
        let b = (d[2] ?? "").split(",");
        let _ = (d[3] ?? "").split(",");
        let u = [];
        for (let p = 0; p < l.length; p++)
          u.push(new PetCustomPart(parseInt(l[p] ?? "-1", 10), parseInt(b[p] ?? "-1", 10), parseInt(_[p] ?? "-1", 10)));
        f = r.getPetImage(
          c,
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
        if (d.length < 3) break;
        let l = (d[1] ?? "").split(",");
        let b = (d[2] ?? "").split(",");
        let _ = [];
        for (let u = 0; u < l.length; u++)
          _.push(
            new PetCustomPart(
              parseInt(l[u] ?? "-1", 10),
              PetPreviewCatalogWidget.DEFAULT_PART_ID,
              parseInt(b[u] ?? "-1", 10),
            ),
          );
        f = r.getPetImage(
          c,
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
        if (d.length < 4) break;
        let l = [new PetCustomPart(parseInt(d[1] ?? "-1", 10), parseInt(d[2] ?? "-1", 10), parseInt(d[3] ?? "-1", 10))];
        f = r.getPetImage(
          c,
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
    return f != null ? ((t.previewCallbackId = f.id), f.data) : null;
  }
  getProductImageAsset(t) {
    return this.page?.viewer.catalog?.assets.getAssetByName(t)?.content ?? null;
  }
  setPreviewImage(t, r, a = null) {
    if (this._teaserImage == null || this.window?.disposed) {
      t?.dispose();
      return;
    }
    let s = t;
    let o = r;
    if (s == null) {
      s = new BitmapData(1, 1);
      o = true;
    }
    if (this._teaserImage.bitmap == null) {
      this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
    }
    this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
    let d = new FlashPoint((this._teaserImage.width - s.width) / 2, (this._teaserImage.height - s.height) / 2);
    this._teaserImage.bitmap.copyPixels(s, s.rect, d, null, null, true);
    this._teaserImage.invalidate();
    this._teaserImage.x = this._teaserImagePosition.x;
    this._teaserImage.y = this._teaserImagePosition.y;
    if (a != null) {
      this._teaserImage.x += a.x;
      this._teaserImage.y += a.y;
    }
    if (o) {
      s.dispose();
    }
  }
};
