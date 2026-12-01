var ProductViewCatalogWidget = class ProductViewCatalogWidget extends CatalogWidget {
  constructor(r, t) {
    super(r);
    this._catalog = t;
  }
  static {
    __name(this, "ProductViewCatalogWidget");
  }
  static WALL_PAPER = 2;
  static FLOOR = 3;
  static LANDSCAPE = 4;
  static PREVIEW_DEFAULT_AVATAR_DIRECTION = 2;
  static PREVIEW_DEFAULT_HEAD_DIRECTION = 3;
  static PREVIEW_AVATAR_DIRECTION_COUNT = 8;
  static PREVIEW_MODE_NONE = 0;
  static PREVIEW_MODE_AVATAR = 1;
  static PREVIEW_MODE_FLOOR_FURNITURE = 2;
  static PREVIEW_MODE_WALL_ITEM = 3;
  static PREVIEW_ACTION_STAND = 0;
  static PREVIEW_ACTION_WALK = 1;
  static PREVIEW_ACTION_DANCE = 2;
  static PREVIEW_ACTION_SIT = 3;
  static PREVIEW_ACTION_LAY = 4;
  static PREVIEW_ACTION_WAVE = 5;
  static PREVIEW_ACTION_COUNT = 6;
  static PREVIEW_SIT_LOCATION = new Vector3d(2, 2, 0.55);
  static PREVIEW_LAY_LOCATION = new Vector3d(1, 1, 0.8);
  static PREVIEW_ZOOM_LEVEL_NORMAL = 1;
  static PREVIEW_ZOOM_LEVEL_CLOSE = 2;
  static PREVIEW_ZOOM_IN_CAMERA_OFFSET_Y = 41;
  static PREVIEW_ZOOM_MOVE_SPEED_DENOMINATOR = 9;
  static PREVIEW_ZOOM_SPEED_SLOW = 0.12;
  _dynDealBackground = null;
  _productName = null;
  _productDescription = null;
  _tradeableIcon = null;
  _recyclableIcon = null;
  _teaserImage = null;
  _roomCanvasContainer = null;
  _rotateAvatarLeftButton = null;
  _rotateAvatarRightButton = null;
  _togglePreviewMagicButton = null;
  _togglePreviewZoomButton = null;
  _productImageWidgetWindow = null;
  _productImageWidget = null;
  _roomCanvas = null;
  _roomCanvasSprite = null;
  _roomCanvasDisplayObject = null;
  _teaserImagePosition = new FlashPoint();
  _bundleGrid = null;
  _gridItemLayout = null;
  _effectSprites = [];
  _overrideStuffData = null;
  _previewProductEvent = null;
  _priceOnProductWindow = null;
  _showPriceOnProduct = true;
  _totalPriceWidgetInitialized = false;
  _roomCanvasEnabled = true;
  _offer = null;
  _mouseDownOnRoomCanvas = false;
  _previewMode = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
  _canRotateFloorFurniture = false;
  _previewAvatarDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_AVATAR_DIRECTION;
  _previewAvatarHeadDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_HEAD_DIRECTION;
  _previewAvatarAction = ProductViewCatalogWidget.PREVIEW_ACTION_STAND;
  _previewZoomLevel = ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL;
  _previewZoomAnimationProgress = 0;
  _previewZoomAnimationTargetProgress = 0;
  _previewZoomAnimationDistance = 0;
  _previewZoomAnimationSpeed = 0;
  _previewZoomAnimationStarting = false;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.ROOM_CHANGED, this.onRoomChanged);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, this.onStuffDataSet);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerEvent);
      this.events?.removeEventListener?.(
        CatalogWidgetEventEnum.TOTAL_PRICE_WIDGET_INITIALIZED,
        this.onTotalPriceWidgetInitialized,
      );
      HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
      this._rotateAvatarLeftButton?.removeEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarLeft);
      this._rotateAvatarRightButton?.removeEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarRight);
      this._togglePreviewMagicButton?.removeEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewMagic);
      this._togglePreviewZoomButton?.removeEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewZoom);
      this.setFloorFurnitureRotationAvailabilityMonitorEnabled(false);
      this.stopPreviewZoomAnimation();
      this.removeEffectSprites();
      this._dynDealBackground = null;
      this._productName = null;
      this._productDescription = null;
      this._tradeableIcon = null;
      this._recyclableIcon = null;
      this._teaserImage = null;
      this._roomCanvasContainer = null;
      this._rotateAvatarLeftButton = null;
      this._rotateAvatarRightButton = null;
      this._togglePreviewMagicButton = null;
      this._togglePreviewZoomButton = null;
      this._productImageWidgetWindow = null;
      this._productImageWidget = null;
      this._roomCanvas = null;
      this._roomCanvasSprite = null;
      this._roomCanvasDisplayObject = null;
      this._bundleGrid = null;
      this._gridItemLayout = null;
      this._overrideStuffData = null;
      this._previewProductEvent = null;
      this._priceOnProductWindow = null;
      this._catalog = null;
      this._offer = null;
      super.dispose();
    }
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.PRODUCT_VIEW);
    if (!this._isEmbedded && this._window?.getChildAt(0) != null) {
      let i = this._window.getChildAt(0);
      i.width = this._window.width;
      i.height = this._window.height;
    }
    this._roomCanvasEnabled = this._window?.tags.indexOf("NO_ROOM_CANVAS") === -1;
    this._productName = this._window?.findChildByName("ctlg_product_name") ?? null;
    this._productDescription = this._window?.findChildByName("ctlg_description") ?? null;
    this._tradeableIcon = this._window?.findChildByName("tradeable_icon");
    if (this._tradeableIcon != null) {
      this._tradeableIcon.visible = false;
    }
    this._recyclableIcon = this._window?.findChildByName("recyclable_icon");
    if (this._recyclableIcon != null) {
      this._recyclableIcon.visible = false;
    }
    this._teaserImage = this._window?.findChildByName("ctlg_teaserimg_1");
    this._roomCanvasContainer = this._window?.findChildByName("room_canvas_container");
    this._productImageWidgetWindow = this._window?.findChildByName("product_image_widget");
    this._bundleGrid = this._window?.findChildByName("bundleGrid");
    if (this._productName != null) {
      this._productName.caption = "";
      let i = this._productName;
      if (i != null) {
        i.textColor = 0;
      }
    }
    if (this._productDescription != null) {
      this._productDescription.caption = "";
      let i = this._productDescription;
      if (i != null) {
        i.textColor = 0;
      }
    }
    if (this._teaserImage != null) {
      this._teaserImagePosition = new FlashPoint(this._teaserImage.x, this._teaserImage.y);
    }
    if (this._roomCanvasContainer != null) {
      this._roomCanvasContainer.visible = false;
      this._roomCanvas = this._roomCanvasContainer.findChildByName("room_canvas");
      if (this._roomCanvas != null && this._catalog?.roomPreviewer != null) {
        this._roomCanvasContainer.procedure = this.roomCanvasContainerProcedure;
        this.refreshRoomCanvasBinding(true);
      } else {
        this._roomCanvasContainer = null;
        this._roomCanvas = null;
      }
    }
    this._rotateAvatarLeftButton = this._window?.findChildByName("rotate_avatar_left") ?? null;
    if (this._rotateAvatarLeftButton != null) {
      this._rotateAvatarLeftButton.visible = false;
      this._rotateAvatarLeftButton.addEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarLeft);
    }
    this._rotateAvatarRightButton = this._window?.findChildByName("rotate_avatar_right") ?? null;
    if (this._rotateAvatarRightButton != null) {
      this._rotateAvatarRightButton.visible = false;
      this._rotateAvatarRightButton.addEventListener(WindowMouseEvent.CLICK, this.onRotateAvatarRight);
    }
    this._togglePreviewMagicButton = this._window?.findChildByName("toggle_preview_magic") ?? null;
    if (this._togglePreviewMagicButton != null) {
      this._togglePreviewMagicButton.visible = false;
      this._togglePreviewMagicButton.addEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewMagic);
    }
    this._togglePreviewZoomButton = this._window?.findChildByName("toggle_preview_zoom") ?? null;
    if (this._togglePreviewZoomButton != null) {
      this._togglePreviewZoomButton.visible = false;
      this._togglePreviewZoomButton.addEventListener(WindowMouseEvent.CLICK, this.onTogglePreviewZoom);
    }
    if (this._productImageWidgetWindow != null) {
      this._productImageWidget = this._productImageWidgetWindow.widget;
      this._productImageWidgetWindow.visible = false;
    }
    let r = this._catalog?.assets.getAssetByName("gridItem");
    this._gridItemLayout = r?.content ?? null;
    let t = this._catalog?.assets.getAssetByName("ctlg_dyndeal_background");
    this._dynDealBackground = t?.content?.clone() ?? null;
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onPreviewProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.ROOM_CHANGED, this.onRoomChanged);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, this.onStuffDataSet);
    this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerEvent);
    this.events?.addEventListener?.(
      CatalogWidgetEventEnum.TOTAL_PRICE_WIDGET_INITIALIZED,
      this.onTotalPriceWidgetInitialized,
    );
    return true;
  }
  imageReady(r, t) {
    if (!(this.disposed || this.page?.offers == null)) {
      for (let i of this.page.offers)
        if (i.previewCallbackId === r) {
          this.setPreviewImage(t, true);
          i.previewCallbackId = 0;
          break;
        }
    }
  }
  imageFailed(r) {}
  closed() {
    if (this._catalog?.roomPreviewer != null) {
      this._catalog.roomPreviewer.disableUpdate = true;
    }
    this.setPreviewMode(ProductViewCatalogWidget.PREVIEW_MODE_NONE);
  }
  onDragAndDropDone(r, t) {}
  refreshRoomCanvasBinding(r = false) {
    if (this._roomCanvas == null) return;
    let t = this._catalog?.roomPreviewer ?? null;
    if (t == null) return;
    t.disableUpdate = false;
    if (r) {
      t.reset(false);
    }
    let i = t.getRoomCanvas(this._roomCanvas.width, this._roomCanvas.height);
    if (i != null) {
      this.bindRoomCanvasDisplayObject(i);
      this.applyRoomCanvasZoom();
    }
  }
  bindRoomCanvasDisplayObject(r) {
    if (!(this._roomCanvas == null || r == null)) {
      if (this._roomCanvasSprite == null) {
        this._roomCanvasSprite = new FlashSprite();
        this._roomCanvasSprite.mouseEnabled = false;
        this._roomCanvasSprite.mouseChildren = false;
        this._roomCanvas.setDisplayObject(this._roomCanvasSprite);
        if (this._previewZoomAnimationProgress !== this._previewZoomAnimationTargetProgress) {
          this.startPreviewZoomAnimation();
        }
        this.setFloorFurnitureRotationAvailabilityMonitorEnabled(
          this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE,
        );
      }
      this._roomCanvasSprite.scrollRect = new FlashRectangle(0, 0, this._roomCanvas.width, this._roomCanvas.height);
      if (this._roomCanvasDisplayObject !== r || r.parent !== this._roomCanvasSprite) {
        if (this._roomCanvasDisplayObject != null && this._roomCanvasDisplayObject.parent === this._roomCanvasSprite) {
          this._roomCanvasSprite.removeChild(this._roomCanvasDisplayObject);
        }
        if (r.parent != null) {
          r.parent.removeChild(r);
        }
        this._roomCanvasSprite.addChild(r);
        this._roomCanvasDisplayObject = r;
      }
    }
  }
  onRoomChanged = __name((r) => {
    this.refreshRoomCanvasBinding();
    if (this._previewProductEvent != null) {
      this.onPreviewProduct(this._previewProductEvent);
    }
  }, "onRoomChanged");
  onRotateAvatarLeft = __name((r) => {
    this.rotateCurrentPreview(1);
    r.stopPropagation();
  }, "onRotateAvatarLeft");
  onRotateAvatarRight = __name((r) => {
    this.rotateCurrentPreview(-1);
    r.stopPropagation();
  }, "onRotateAvatarRight");
  onTogglePreviewMagic = __name((r) => {
    this.cyclePreviewAvatarAction();
    r.stopPropagation();
  }, "onTogglePreviewMagic");
  onTogglePreviewZoom = __name((r) => {
    this.togglePreviewZoom();
    r.stopPropagation();
  }, "onTogglePreviewZoom");
  roomCanvasContainerProcedure = __name((r, t) => {
    switch (r.type) {
      case WindowMouseEvent.CLICK:
        this._catalog?.roomPreviewer?.changeRoomObjectState();
        break;
      case WindowMouseEvent.UP:
      case WindowMouseEvent.OVER:
        this._mouseDownOnRoomCanvas = false;
        break;
      case WindowMouseEvent.DOWN:
        this._mouseDownOnRoomCanvas = true;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseDownOnRoomCanvas && this._offer != null && this._catalog?.isDraggable(this._offer)) {
          let i = this._offer;
          this._catalog.requestSelectedItemToMover(this, i);
        }
        this._mouseDownOnRoomCanvas = false;
        break;
    }
  }, "roomCanvasContainerProcedure");
  onPreviewProduct = __name((r) => {
    let t = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let i = false;
    if (r == null) return;
    this._previewProductEvent = r;
    this.removeEffectSprites();
    this._offer = r.offer;
    if (this._bundleGrid != null) {
      this._bundleGrid.visible = false;
      this._bundleGrid.destroyGridItems();
    }
    if (this._productName != null) {
      this._productName.caption = r.offer.localizationName;
    }
    if (this._productDescription != null) {
      this._productDescription.caption = r.offer.localizationDescription;
      this._productDescription.y =
        this._productName != null ? this._productName.y + this._productName.height : this._productDescription.y;
    }
    this.updateAvailabilityIndicators(r.offer);
    if (this._catalog?.multiplePurchaseEnabled && r.offer.bundlePurchaseAllowed && this._totalPriceWidgetInitialized) {
      this.setSpinnerToBundleRuleset();
      this._showPriceOnProduct = false;
      this.setBundleInfoWidgetToOffer(r.offer);
    } else {
      this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.HIDE));
      this.events?.dispatchEvent?.(
        new CatalogWidgetBundleDisplayExtraInfoEvent(CatalogWidgetBundleDisplayExtraInfoEvent.HIDE),
      );
      this._showPriceOnProduct = true;
    }
    if (this._showPriceOnProduct && this._catalog?.utils != null && this._window != null) {
      this._priceOnProductWindow = this._catalog.utils.showPriceOnProduct(
        r.offer,
        this._window,
        this._priceOnProductWindow,
        this._teaserImage,
        -6,
        false,
        6,
        this.page?.acceptSeasonCurrencyAsCredits ?? false,
        this.page?.acceptSeasonCurrencyAsCredits ?? false,
      );
    } else {
      if (this._priceOnProductWindow != null && this._window != null) {
        this._window.removeChild(this._priceOnProductWindow);
        this._priceOnProductWindow.dispose();
        this._priceOnProductWindow = null;
      }
    }
    if (this._catalog?.utils != null && this._window != null) {
      if (r.offer.badgeCode != null && r.offer.badgeCode !== "") {
        this._catalog.utils.showExtraOnProduct(
          ProductCategoryEnum.BADGE,
          r.offer.badgeCode,
          this._window,
          6,
          44,
          false,
          false,
        );
      } else {
        if (r.offer.extraChatStyleCode != null && r.offer.extraChatStyleCode !== "") {
          this._catalog.utils.showExtraOnProduct(
            ProductCategoryEnum.CHAT_STYLE,
            r.offer.extraChatStyleCode,
            this._window,
            6,
            44,
            false,
            false,
          );
        } else {
          if (ProductViewCatalogWidget.ninjaEffectBundled(r)) {
            this._catalog.utils.showAssetImageAsBadgeOnProduct(
              "catalogue_effects_ninja",
              this._window,
              6,
              44,
              true,
              false,
            );
          } else {
            this._catalog.utils.hideExtraFromProduct(this._window);
          }
        }
      }
    }
    if (this._productImageWidgetWindow != null) {
      this._productImageWidgetWindow.visible = false;
    }
    if (ProductImageConfiguration.hasProductImage(r.offer.localizationId)) {
      this.setPreviewFromAsset(ProductImageConfiguration.PRODUCT_IMAGES[r.offer.localizationId]);
      if (this._roomCanvasContainer != null) {
        this._roomCanvasContainer.visible = false;
      }
    } else {
      ({ previewMode: t, rotationAvailable: i } = this.getOfferPreview(r.offer));
    }
    this.setPreviewMode(t, i);
    let s = this._roomCanvasEnabled && this._roomCanvas != null && this._roomCanvasContainer?.visible === true;
    if (this._productName) {
      this._productName.textColor = s ? 4294967295 : 4278190080;
    }
    if (this._productDescription) {
      this._productDescription.textColor = s ? 4294967295 : 4278190080;
    }
    this._window?.invalidate();
  }, "onPreviewProduct");
  getOfferPreview(r) {
    let t = null;
    let i = null;
    let s = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let o = false;
    switch (r.pricingModel) {
      case Offer.PRICING_MODEL_BUNDLE:
        t = this._dynDealBackground?.clone() ?? null;
        if (this._bundleGrid != null) {
          this._bundleGrid.visible = true;
          let d = r.productContainer;
          if (d != null && this._gridItemLayout != null) {
            d.populateItemGrid(this._bundleGrid, this._gridItemLayout);
            this._bundleGrid.scrollV = 0;
          }
        }
        if (this._roomCanvasContainer != null) {
          this._roomCanvasContainer.visible = false;
        }
        break;
      case Offer.PRICING_MODEL_SINGLE:
      case Offer.PRICING_MODEL_MULTI:
      case Offer.PRICING_MODEL_FURNI:
        ({ image: t, offset: i, previewMode: s, rotationAvailable: o } = this.getProductPreview(r.product, r));
        break;
      default:
        break;
    }
    this.setPreviewImage(t, t != null, i);
    return { previewMode: s, rotationAvailable: o };
  }
  getProductPreview(r, t) {
    let i = null;
    let s = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let o = false;
    if (r == null) return { image: null, offset: null, previewMode: s, rotationAvailable: o };
    let d = this._catalog?.roomPreviewer ?? null;
    switch (
      (this._roomCanvasContainer != null &&
        this._roomCanvasEnabled &&
        (this._roomCanvasContainer.visible =
          r.productType === ProductTypeEnum.PRODUCT_TYPE_STUFF ||
          r.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM ||
          r.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT),
      r.productType)
    ) {
      case ProductTypeEnum.PRODUCT_TYPE_STUFF:
        if (d != null && this._roomCanvas != null) {
          d.addViewOffset.y = r.isUniqueLimitedItem ? -15 : 0;
          d.disableUpdate = false;
          if (r.furnitureData == null) break;
          if (
            r.furnitureData?.category === FurniCategory.FIGURE_PURCHASABLE_SET &&
            this._catalog?.avatarRenderManager_ != null &&
            this._catalog.sessionDataManager != null
          ) {
            let c = this._catalog.sessionDataManager.getFloorItemData(r.furnitureData.id);
            let f = [];
            for (let b of c?.customParams.split(",") ?? []) {
              let _ = Number.parseInt(b, 10);
              if (!Number.isNaN(_)) {
                if (
                  this._catalog.avatarRenderManager_.isValidFigureSetForGender(
                    _,
                    this._catalog.sessionDataManager.gender,
                  )
                ) {
                  f.push(_);
                }
              }
            }
            let l = this._catalog.avatarRenderManager_.getFigureStringWithFigureIds(
              this._catalog.sessionDataManager.figure,
              this._catalog.sessionDataManager.gender,
              f,
            );
            d.addAvatarIntoRoom(l, 0);
            this.applyPreviewAvatarDirection(d);
            this.applyPreviewAvatarAction(d);
            s = ProductViewCatalogWidget.PREVIEW_MODE_AVATAR;
          } else {
            d.addFurnitureIntoRoom(r.productClassId, new Vector3d(90, 0, 0), this._overrideStuffData);
            s = ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE;
            o = d.canRotatePreviewFurniture();
          }
        } else {
          i =
            this.page?.viewer.roomEngine?.getFurnitureImage(
              r.productClassId,
              new Vector3d(90, 0, 0),
              64,
              this,
              0,
              r.extraParam,
              -1,
              -1,
              this._overrideStuffData,
            ) ?? null;
          t.previewCallbackId = i?.id ?? 0;
        }
        break;
      case ProductTypeEnum.PRODUCT_TYPE_ITEM:
        if (
          d != null &&
          this._roomCanvas != null &&
          r.furnitureData != null &&
          [
            ProductViewCatalogWidget.WALL_PAPER,
            ProductViewCatalogWidget.FLOOR,
            ProductViewCatalogWidget.LANDSCAPE,
          ].indexOf(r.furnitureData.category) !== -1
        ) {
          let c = this._catalog?.roomEngine?.activeRoomId ?? 0;
          let f = this._catalog?.roomEngine?.getRoomStringValue(c, RoomObjectVariableEnum.ROOM_WALL_TYPE) || "101";
          let l = this._catalog?.roomEngine?.getRoomStringValue(c, RoomObjectVariableEnum.ROOM_FLOOR_TYPE) || "101";
          let b = this._catalog?.roomEngine?.getRoomStringValue(c, RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE) || "1.1";
          let _ = r.furnitureData.category === ProductViewCatalogWidget.FLOOR ? r.extraParam : l;
          let u = r.furnitureData.category === ProductViewCatalogWidget.WALL_PAPER ? r.extraParam : f;
          let p = r.furnitureData.category === ProductViewCatalogWidget.LANDSCAPE ? r.extraParam : b;
          d.updateRoomWallsAndFloorVisibility(true, true);
          d.updateObjectRoom(_, u, p);
          if (r.furnitureData.category === ProductViewCatalogWidget.LANDSCAPE) {
            let m =
              this._catalog?.getFurnitureDataByName("window_double_default", ProductTypeEnum.PRODUCT_TYPE_ITEM) ?? null;
            if (m != null) {
              d.addWallItemIntoRoom(m.id, new Vector3d(90, 0, 0), m.customParams);
            }
          }
        } else if (d != null && this._roomCanvas != null) {
          d.disableUpdate = false;
          d.addWallItemIntoRoom(r.productClassId, new Vector3d(90, 0, 0), r.extraParam);
          s = d.hasPreviewWallItem()
            ? ProductViewCatalogWidget.PREVIEW_MODE_WALL_ITEM
            : ProductViewCatalogWidget.PREVIEW_MODE_NONE;
        } else {
          i =
            this.page?.viewer.roomEngine?.getWallItemImage(
              r.productClassId,
              new Vector3d(90, 0, 0),
              64,
              this,
              0,
              r.extraParam,
            ) ?? null;
          t.previewCallbackId = i?.id ?? 0;
        }
        break;
      case ProductTypeEnum.PRODUCT_TYPE_RENTABLE_BOT: {
        let c =
          this._catalog?.avatarRenderManager_?.createAvatarImage(r.extraParam, AvatarScaleType.LARGE, null) ?? null;
        if (c != null) {
          c.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
          c.setDirection(AvatarSetType.FULL, 4);
          c.setDirection(AvatarSetType.HEAD, 3);
          let f = c.getCroppedImage(AvatarSetType.FULL);
          c.dispose();
          return { image: f, offset: null, previewMode: s, rotationAvailable: o };
        }
        break;
      }
      case ProductTypeEnum.PRODUCT_TYPE_EFFECT:
        if (d != null && this._roomCanvas != null) {
          d.disableUpdate = false;
          d.addAvatarIntoRoom(this._catalog?.sessionDataManager?.figure ?? "", r.productClassId);
          this.applyPreviewAvatarDirection(d);
          this.applyPreviewAvatarAction(d);
          s = ProductViewCatalogWidget.PREVIEW_MODE_AVATAR;
          break;
        }
        return { ...this.getEffectPreviewImage(r.productClassId), previewMode: s, rotationAvailable: o };
      case ProductTypeEnum.PRODUCT_TYPE_CLUB:
        break;
      case ProductTypeEnum.PRODUCT_TYPE_HABBICON: {
        let c = this.getHabbiconPreviewBitmap(r.extraParam);
        if (c == null) {
          HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
          c = new BitmapData(40, 40, false, 9408399);
        }
        return { image: c, offset: null, previewMode: s, rotationAvailable: o };
      }
      default:
        if (
          ProductDisplayWrapper.isSupported(r.productType) &&
          this._productImageWidgetWindow != null &&
          this._productImageWidget != null
        ) {
          this._productImageWidgetWindow.visible = true;
          this._productImageWidget.productInfo = new ProductDisplayWrapper(r);
          if (this._roomCanvasContainer != null) {
            this._roomCanvasContainer.visible = false;
          }
          // patch 017-chat-style-preview-once
          i = { data: null };
          // end patch 017-chat-style-preview-once
        }
        break;
    }
    return i != null
      ? { image: i.data, offset: null, previewMode: s, rotationAvailable: o }
      : {
          image: r.initIcon(t.productContainer ?? {}, this, null, t, null, this._overrideStuffData),
          offset: null,
          previewMode: s,
          rotationAvailable: o,
        };
  }
  rotateCurrentPreview(r) {
    let t = this._catalog?.roomPreviewer ?? null;
    if (t != null)
      switch (this._previewMode) {
        case ProductViewCatalogWidget.PREVIEW_MODE_AVATAR:
          this.rotatePreviewAvatar(r, t);
          break;
        case ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE:
          t.rotatePreviewFurniture(r > 0);
          break;
        case ProductViewCatalogWidget.PREVIEW_MODE_WALL_ITEM:
          t.rotatePreviewWallItem();
          break;
      }
  }
  rotatePreviewAvatar(r, t) {
    if (!(this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR || t == null)) {
      if (
        this._previewAvatarAction === ProductViewCatalogWidget.PREVIEW_ACTION_SIT &&
        this.isDiagonalAvatarDirection(this._previewAvatarDirection + r)
      ) {
        r *= 2;
      } else {
        if (
          this._previewAvatarAction === ProductViewCatalogWidget.PREVIEW_ACTION_LAY &&
          !this.isValidLayingDirection(this._previewAvatarDirection + r)
        ) {
          if (this._previewAvatarDirection === 0) {
            r = 2;
          } else {
            r = -this._previewAvatarDirection;
          }
        }
      }
      this._previewAvatarDirection = this.normalizeAvatarDirection(this._previewAvatarDirection + r);
      this._previewAvatarHeadDirection = this._previewAvatarDirection;
      this.applyPreviewAvatarDirection(t);
    }
  }
  cyclePreviewAvatarAction() {
    let r = this._catalog?.roomPreviewer ?? null;
    if (!(this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR || r == null)) {
      this._previewAvatarAction = this.getNextPreviewAvatarAction(this._previewAvatarAction);
      this.applyPreviewAvatarAction(r);
    }
  }
  togglePreviewZoom() {
    if (this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR) {
      this._previewZoomLevel =
        this._previewZoomLevel === ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL
          ? ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE
          : ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL;
      this.animatePreviewZoomToSelection();
      this.updatePreviewControls();
    }
  }
  applyPreviewAvatarDirection(r) {
    if (r != null) {
      r.updateAvatarDirectionAndLocation(
        this._previewAvatarDirection,
        this._previewAvatarHeadDirection,
        this.getPreviewAvatarLocation(),
      );
      r.updatePreviewRoomView(true);
      r.updateRoomEngine();
    }
  }
  setPreviewMode(r, t = false) {
    let i = r;
    if (!this._roomCanvasEnabled || this._roomCanvasContainer == null || !this._roomCanvasContainer.visible) {
      i = ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    }
    if (
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR &&
      i !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR
    ) {
      this.resetPreviewAvatarDirection();
      this.resetPreviewAvatarAction();
      this.resetPreviewZoom();
      this.setPreviewZoomAnimationTarget(0, true);
    }
    if (
      this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_AVATAR &&
      i === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR
    ) {
      this._previewZoomLevel = ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE;
      this.setPreviewZoomAnimationTarget(1, true);
    }
    this._previewMode = i;
    this._canRotateFloorFurniture = this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE && t;
    this.setFloorFurnitureRotationAvailabilityMonitorEnabled(
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE,
    );
    if (
      this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR &&
      this._previewZoomAnimationProgress !== this._previewZoomAnimationTargetProgress
    ) {
      this.animatePreviewZoomToSelection();
    }
    this.updatePreviewControls();
  }
  setFloorFurnitureRotationAvailabilityMonitorEnabled(r) {
    if (this._roomCanvasSprite != null) {
      if (r) {
        if (!this._roomCanvasSprite.hasEventListener(FlashEvent.ENTER_FRAME)) {
          this._roomCanvasSprite.addEventListener(
            FlashEvent.ENTER_FRAME,
            this.onFloorFurnitureRotationAvailabilityFrame,
          );
        }
      } else {
        this._roomCanvasSprite.removeEventListener(
          FlashEvent.ENTER_FRAME,
          this.onFloorFurnitureRotationAvailabilityFrame,
        );
      }
    }
  }
  onFloorFurnitureRotationAvailabilityFrame = __name((r) => {
    let t = this._catalog?.roomPreviewer ?? null;
    if (this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE || t == null) {
      this.setFloorFurnitureRotationAvailabilityMonitorEnabled(false);
      return;
    }
    let i = t.canRotatePreviewFurniture();
    if (this._canRotateFloorFurniture !== i) {
      this._canRotateFloorFurniture = i;
      this.updatePreviewControls();
    }
  }, "onFloorFurnitureRotationAvailabilityFrame");
  updatePreviewControls() {
    let r = this._previewMode === ProductViewCatalogWidget.PREVIEW_MODE_AVATAR;
    let t = this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_NONE;
    let i =
      t &&
      (this._previewMode !== ProductViewCatalogWidget.PREVIEW_MODE_FLOOR_FURNITURE || this._canRotateFloorFurniture);
    this.setPreviewButtonState(this._rotateAvatarLeftButton, t, i);
    this.setPreviewButtonState(this._rotateAvatarRightButton, t, i);
    this.setPreviewButtonState(this._togglePreviewMagicButton, r, r);
    this.setPreviewButtonState(this._togglePreviewZoomButton, r, r);
  }
  setPreviewButtonState(r, t, i) {
    if (r != null) {
      r.visible = t;
      if (i) {
        r.enable();
      } else {
        r.disable();
      }
    }
  }
  resetPreviewAvatarDirection() {
    this._previewAvatarDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_AVATAR_DIRECTION;
    this._previewAvatarHeadDirection = ProductViewCatalogWidget.PREVIEW_DEFAULT_HEAD_DIRECTION;
  }
  resetPreviewAvatarAction() {
    this._previewAvatarAction = ProductViewCatalogWidget.PREVIEW_ACTION_STAND;
  }
  getPreviewAvatarLocation() {
    switch (this._previewAvatarAction) {
      case ProductViewCatalogWidget.PREVIEW_ACTION_SIT:
        return ProductViewCatalogWidget.PREVIEW_SIT_LOCATION;
      case ProductViewCatalogWidget.PREVIEW_ACTION_LAY:
        return ProductViewCatalogWidget.PREVIEW_LAY_LOCATION;
      default:
        return null;
    }
  }
  applyPreviewAvatarAction(r) {
    if (r != null) {
      switch (
        (r.updateObjectUserAction(RoomObjectVariableEnum.AVATAR_DANCE, 0),
        r.updateObjectUserAction(RoomObjectVariableEnum.AVATAR_EXPRESSION, 0),
        this._previewAvatarAction)
      ) {
        case ProductViewCatalogWidget.PREVIEW_ACTION_WALK:
          r.updateUserPosture(AvatarAction.POSTURE_WALK);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_DANCE:
          r.updateUserPosture(AvatarAction.POSTURE_STAND);
          r.updateObjectUserAction(RoomObjectVariableEnum.AVATAR_DANCE, 1);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_SIT:
          r.updateUserPosture(AvatarAction.POSTURE_SIT);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_LAY:
          r.updateUserPosture(AvatarAction.POSTURE_LAY);
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_WAVE:
          r.updateUserPosture(AvatarAction.POSTURE_STAND);
          r.updateObjectUserAction(
            RoomObjectVariableEnum.AVATAR_EXPRESSION,
            AvatarAction.getExpressionId(AvatarAction.EXPRESSION_WAVE),
          );
          break;
        case ProductViewCatalogWidget.PREVIEW_ACTION_STAND:
        default:
          r.updateUserPosture(AvatarAction.POSTURE_STAND);
          break;
      }
      r.updateAvatarDirectionAndLocation(
        this._previewAvatarDirection,
        this._previewAvatarHeadDirection,
        this.getPreviewAvatarLocation(),
      );
      r.updatePreviewRoomView(true);
      r.updateRoomEngine();
    }
  }
  getNextPreviewAvatarAction(r) {
    let t = r;
    do t = (t + 1) % ProductViewCatalogWidget.PREVIEW_ACTION_COUNT;
    while (this.isPreviewAvatarActionSkippedForDirection(t, this._previewAvatarDirection));
    return t;
  }
  isPreviewAvatarActionSkippedForDirection(r, t) {
    return (
      (r === ProductViewCatalogWidget.PREVIEW_ACTION_SIT && this.isDiagonalAvatarDirection(t)) ||
      (r === ProductViewCatalogWidget.PREVIEW_ACTION_LAY && !this.isValidLayingDirection(t))
    );
  }
  resetPreviewZoom() {
    this._previewZoomLevel = ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL;
  }
  animatePreviewZoomToSelection() {
    this.setPreviewZoomAnimationTarget(
      this._previewZoomLevel === ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE ? 1 : 0,
    );
  }
  setPreviewZoomAnimationTarget(r, t = false) {
    r = Math.max(0, Math.min(1, r));
    this._previewZoomAnimationTargetProgress = r;
    if (t) {
      this.stopPreviewZoomAnimation();
      this._previewZoomAnimationProgress = r;
      this._previewZoomAnimationDistance = 0;
      this._previewZoomAnimationSpeed = 0;
      this._previewZoomAnimationStarting = false;
      this.applyRoomCanvasZoom();
      return;
    }
    let i = Math.abs(this._previewZoomAnimationTargetProgress - this._previewZoomAnimationProgress);
    if (i <= 0) {
      this.stopPreviewZoomAnimation();
      this._previewZoomAnimationProgress = this._previewZoomAnimationTargetProgress;
      this._previewZoomAnimationSpeed = 0;
      this._previewZoomAnimationStarting = false;
      this.applyRoomCanvasZoom();
      return;
    }
    this._previewZoomAnimationDistance = i;
    this._previewZoomAnimationStarting = true;
    this.startPreviewZoomAnimation();
  }
  startPreviewZoomAnimation() {
    if (!(this._roomCanvasSprite == null || this._roomCanvasSprite.hasEventListener(FlashEvent.ENTER_FRAME))) {
      this._roomCanvasSprite.addEventListener(FlashEvent.ENTER_FRAME, this.onPreviewZoomAnimationFrame);
    }
  }
  stopPreviewZoomAnimation() {
    if (this._roomCanvasSprite != null && this._roomCanvasSprite.hasEventListener(FlashEvent.ENTER_FRAME)) {
      this._roomCanvasSprite.removeEventListener(FlashEvent.ENTER_FRAME, this.onPreviewZoomAnimationFrame);
    }
  }
  onPreviewZoomAnimationFrame = __name((r) => {
    let t = this._previewZoomAnimationTargetProgress - this._previewZoomAnimationProgress;
    let i = Math.abs(t);
    if (i <= ProductViewCatalogWidget.PREVIEW_ZOOM_SPEED_SLOW) {
      this._previewZoomAnimationProgress = this._previewZoomAnimationTargetProgress;
      this._previewZoomAnimationSpeed = 0;
      this._previewZoomAnimationStarting = false;
      this.stopPreviewZoomAnimation();
      this.applyRoomCanvasZoom();
      return;
    }
    if (i > this._previewZoomAnimationDistance) {
      this._previewZoomAnimationDistance = i;
    }
    let s = Math.sin((Math.PI * i) / this._previewZoomAnimationDistance);
    let o = ProductViewCatalogWidget.PREVIEW_ZOOM_SPEED_SLOW * 0.5;
    let d = this._previewZoomAnimationDistance / ProductViewCatalogWidget.PREVIEW_ZOOM_MOVE_SPEED_DENOMINATOR;
    let c = o + (d - o) * s;
    if (this._previewZoomAnimationStarting) {
      if (c < this._previewZoomAnimationSpeed) {
        c = this._previewZoomAnimationSpeed;
        if (c > i) {
          c = i;
        }
      } else {
        this._previewZoomAnimationStarting = false;
      }
    }
    this._previewZoomAnimationSpeed = c;
    this._previewZoomAnimationProgress += t > 0 ? c : -c;
    this.applyRoomCanvasZoom();
  }, "onPreviewZoomAnimationFrame");
  applyRoomCanvasZoom() {
    if (this._roomCanvas == null || this._roomCanvasDisplayObject == null) return;
    if (this._roomCanvasSprite != null) {
      this._roomCanvasSprite.scrollRect = new FlashRectangle(0, 0, this._roomCanvas.width, this._roomCanvas.height);
    }
    let r =
      ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL +
      (ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_CLOSE - ProductViewCatalogWidget.PREVIEW_ZOOM_LEVEL_NORMAL) *
        this._previewZoomAnimationProgress;
    let t = ProductViewCatalogWidget.PREVIEW_ZOOM_IN_CAMERA_OFFSET_Y * this._previewZoomAnimationProgress;
    this._roomCanvasDisplayObject.scaleX = r;
    this._roomCanvasDisplayObject.scaleY = r;
    this._roomCanvasDisplayObject.x = -(this._roomCanvas.width * r - this._roomCanvas.width) / 2;
    this._roomCanvasDisplayObject.y = -(this._roomCanvas.height * r - this._roomCanvas.height) / 2 - t;
  }
  normalizeAvatarDirection(r) {
    r %= ProductViewCatalogWidget.PREVIEW_AVATAR_DIRECTION_COUNT;
    if (r < 0) {
      r += ProductViewCatalogWidget.PREVIEW_AVATAR_DIRECTION_COUNT;
    }
    return r;
  }
  isDiagonalAvatarDirection(r) {
    return this.normalizeAvatarDirection(r) % 2 !== 0;
  }
  isValidLayingDirection(r) {
    let t = this.normalizeAvatarDirection(r);
    return t === 0 || t === 2;
  }
  updateAvailabilityIndicators(r) {
    let t = r?.product ?? null;
    let i = t?.furnitureData ?? null;
    let s = this.page == null || !this.page.isBuilderPage;
    let o =
      t != null &&
      i != null &&
      (t.productType === ProductTypeEnum.PRODUCT_TYPE_STUFF || t.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM);
    if (this._tradeableIcon != null) {
      this._tradeableIcon.visible = s && o && !i.tradeable;
    }
    if (this._recyclableIcon != null) {
      this._recyclableIcon.visible = s && o && (!i.recyclable || !i.tradeable);
    }
  }
  setSpinnerToBundleRuleset() {
    if (this._catalog != null) {
      if (this._catalog.bundleDiscountEnabled) {
        this.events?.dispatchEvent?.(
          new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.RESET, 1, this._catalog.bundleDiscountFlatPriceSteps),
        );
      } else {
        this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.RESET, 1));
      }
      this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.SHOW));
      if (this._catalog.bundleDiscountRuleset != null) {
        this.events?.dispatchEvent?.(
          new CatalogWidgetSpinnerEvent(
            CatalogWidgetSpinnerEvent.SET_MAX,
            this._catalog.bundleDiscountRuleset.maxPurchaseSize,
          ),
        );
      }
      this.events?.dispatchEvent?.(new CatalogWidgetSpinnerEvent(CatalogWidgetSpinnerEvent.SET_MIN, 1));
    }
  }
  setBundleInfoWidgetToOffer(r) {
    let t = new ExtraInfoItemData(ExtraInfoItemData.TYPE_RESET_MESSAGE);
    t.activityPointType = r.activityPointType;
    t.priceActivityPoints = r.priceInActivityPoints;
    t.priceCredits = r.priceInCredits;
    t.priceSilver = r.priceInSilver;
    t.badgeCode = r.badgeCode ?? "";
    this.events?.dispatchEvent?.(
      new CatalogWidgetBundleDisplayExtraInfoEvent(CatalogWidgetBundleDisplayExtraInfoEvent.RESET, t),
    );
  }
  getEffectPreviewImage(r) {
    if (this._teaserImage == null) return { image: null, offset: null };
    let t = 4291611852;
    let i = this._window?.findChildByName("pixelsBackground");
    if (i != null) {
      i.visible = true;
      t = i.color;
    }
    let s = new BitmapData(this._teaserImage.width, this._teaserImage.height, false, t);
    let o = this._catalog?.sessionDataManager?.figure ?? "";
    let d = this._catalog?.avatarRenderManager_?.createAvatarImage(o, AvatarScaleType.LARGE) ?? null;
    if (d == null) return { image: s, offset: null };
    let c = null;
    try {
      d.setDirection(AvatarSetType.HEAD, 3);
      d.initActionAppends();
      d.appendAction(AvatarAction.GESTURE, AvatarAction.GESTURE_SMILE);
      d.appendAction(AvatarAction.EFFECT, r);
      d.endActionAppends();
      d.updateAnimationByFrames(1);
      d.updateAnimationByFrames(1);
      c = d.getImage(AvatarSetType.FULL, true);
      let f = new FlashPoint(0, 0);
      let l = new FlashPoint(0, 0);
      if (c != null) {
        l.x = (s.width - c.width) / 2;
        l.y = (s.height - c.height) / 2;
        for (let p of d.getSprites()) {
          if (p.id !== "avatar") continue;
          let m = d.getLayerData(p);
          if (m != null) {
            f.x = m.dx;
            f.y = m.dy;
          }
        }
        let b = 64;
        let _ = new FlashPoint((c.width - b) / 2, c.height - b / 4);
        let u = l.add(_);
        this.addEffectSprites(s, d, f, u, false);
        s.copyPixels(c, c.rect, l, null, null, true);
        this.addEffectSprites(s, d, f, u, true);
      }
      return { image: s, offset: f };
    } finally {
      c?.dispose();
      d.dispose();
    }
  }
  addEffectSprites(r, t, i, s, o = true) {
    for (let d of t.getSprites()) {
      let c = 0;
      let f = d.getDirectionOffsetX(t.getDirection());
      let l = d.getDirectionOffsetY(t.getDirection());
      let b = d.getDirectionOffsetZ(t.getDirection());
      let _ = 0;
      if (o) {
        if (b < 0) continue;
      } else if (b >= 0) continue;
      if (d.hasDirections) {
        _ = t.getDirection();
      }
      let u = t.getLayerData(d);
      if (u != null) {
        c = u.animationFrame;
        f += u.dx;
        l += u.dy;
        _ += u.directionOffset;
      }
      if (_ < 0) {
        _ += 8;
      }
      if (_ > 7) {
        _ -= 8;
      }
      let p = `${t.getScale()}_${d.member}_${_}_${c}`;
      let m = t.getAsset(p);
      if (m == null || !(m.content instanceof BitmapData)) continue;
      let v = m.content.clone();
      let w = s.x - m.offset.x + f;
      let I = s.y - m.offset.y + l;
      if (d.ink === 33) {
        r.draw(v, new FlashMatrix(1, 0, 0, 1, w - i.x, I - i.y), null, BlendMode.ADD, null, false);
      } else {
        r.copyPixels(v, v.rect, new FlashPoint(w - i.x, I - i.y));
      }
      v.dispose();
    }
  }
  removeEffectSprites() {
    for (let r of this._effectSprites) {
      if (r.parent === this._window) {
        this._window?.removeChild(r);
      }
      r.dispose();
    }
    this._effectSprites = [];
  }
  setPreviewImage(r, t, i = null) {
    let s = r ?? new BitmapData(1, 1);
    let o = t || r == null;
    if (this._teaserImage != null && !this.window?.disposed) {
      if (this._teaserImage.bitmap == null) {
        this._teaserImage.bitmap = new BitmapData(this._teaserImage.width, this._teaserImage.height, true, 16777215);
      }
      this._teaserImage.bitmap.fillRect(this._teaserImage.bitmap.rect, 16777215);
      let d = new FlashPoint((this._teaserImage.width - s.width) / 2, (this._teaserImage.height - s.height) / 2);
      this._teaserImage.bitmap.copyPixels(s, s.rect, d, null, null, true);
      this._teaserImage.invalidate();
      this._teaserImage.x = this._teaserImagePosition.x + (i?.x ?? 0);
      this._teaserImage.y = this._teaserImagePosition.y + (i?.y ?? 0);
    }
    if (o) {
      s.dispose();
    }
  }
  setPreviewFromAsset(r) {
    if (r === "" || this._catalog?.assets == null) return;
    let t = this._catalog.assets.getAssetByName(r);
    if (t == null) {
      this.retrievePreviewAsset(r);
      return;
    }
    this.setPreviewImage(t.content, false);
  }
  retrievePreviewAsset(r) {
    if (r === "" || this._catalog == null) return;
    let t = this._catalog.assets.loadAssetFromFile(
      r,
      new URLRequest(`${this._catalog.imageGalleryHost}${r}.gif`),
      "image/gif",
    );
    t?.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
  }
  onPreviewImageReady = __name((r) => {
    let t = r.target;
    if (t != null) {
      this.setPreviewFromAsset(t.assetName);
      t.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onPreviewImageReady);
    }
  }, "onPreviewImageReady");
  onStuffDataSet = __name((r) => {
    this._overrideStuffData = r.stuffData;
    if (this._previewProductEvent != null) {
      this._catalog?.roomPreviewer?.reset(false);
      this.onPreviewProduct(this._previewProductEvent);
    }
  }, "onStuffDataSet");
  onSpinnerEvent = __name((r) => {
    if (r.type !== CatalogWidgetSpinnerEvent.VALUE_CHANGED || this._previewProductEvent == null) return;
    let t = this.window?.findChildByName("price_box_new");
    if (t != null && this._catalog?.utils != null) {
      this._catalog.utils.showPriceInContainer(t, this._previewProductEvent.offer);
    }
  }, "onSpinnerEvent");
  onTotalPriceWidgetInitialized = __name((r) => {
    this._totalPriceWidgetInitialized = true;
  }, "onTotalPriceWidgetInitialized");
  static ninjaEffectBundled(r) {
    return r.offer.productContainer?.products.length !== 2
      ? false
      : r.offer.productContainer.products.some(
          (t) =>
            t.productType === ProductTypeEnum.PRODUCT_TYPE_EFFECT &&
            t.productClassId === Product.EFFECT_CLASSID_NINJA_DISAPPEAR,
        );
  }
  getHabbiconPreviewBitmap(r) {
    let t = HabbiconAssetManager.getPreviewBitmap(Number(r) | 0, false);
    return t != null ? t.clone() : null;
  }
  onProductHabbiconAssetsLoaded = __name((r) => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onProductHabbiconAssetsLoaded);
    if (!this.disposed && this._previewProductEvent != null) {
      this.onPreviewProduct(this._previewProductEvent);
    }
  }, "onProductHabbiconAssetsLoaded");
};
