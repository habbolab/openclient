var RecyclerCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "RecyclerCatalogWidget");
  }
  _objectMover = null;
  _awaitingImages = new Map();
  _engineAnimator = null;
  _waitTimer = null;
  get recycler() {
    return this.catalog?.getRecycler() ?? null;
  }
  get catalog() {
    return this.page?.viewer.catalog ?? null;
  }
  dispose() {
    this._objectMover?.dispose();
    this._objectMover = null;
    this.recycler?.cancel();
    this._engineAnimator?.dispose();
    this._engineAnimator = null;
    this.stopTimer();
    super.dispose();
  }
  init() {
    return !super.init() ||
      (this.attachWidgetView(CatalogWidgetEnum.RECYCLER),
      this.renderSlotGraphics(),
      this.renderDucketCost(),
      this.window
        ?.findChildByName("recycler_recycle")
        ?.addEventListener(WindowMouseEvent.CLICK, this.onRecycleButtonClick),
      this.window?.findChildByName("abort_region")?.addEventListener(WindowMouseEvent.CLICK, this.onAbortClick),
      this.patFrankButton?.addEventListener(WindowMouseEvent.CLICK, this.onPatFrank),
      (this.abortButtonVisible = false),
      (this._engineAnimator = new RecyclerEngineAnimator(
        this.window?.findChildByName("pointer_arrow"),
        this.window?.parent?.findChildByName("recycle_machine"),
        this.onAnimationComplete,
      )),
      this.recycler == null)
      ? false
      : (this.recycler.init(this), true);
  }
  updateUI() {
    let e = this.window;
    for (; e != null;) {
      e.procedure = this.onMainContainerEvent;
      e.mouseThreshold = 0;
      e = e.parent;
    }
    let childByName = this.window?.parent?.findChildByName(PageLocalization.HEADER_DESCRIPTION);
    if (childByName != null) {
      childByName.caption = "${recycler.info.ready}";
    }
    if (this.disabledBorder != null && this.recycler != null) {
      this.disabledBorder.visible = this.recycler.recyclerDisabled;
    }
    this.updateRecycleButton();
  }
  updateSlots() {
    if (!(this.window == null || this.recycler == null)) {
      this._awaitingImages.clear();
      for (let i = 0; i < this.recycler.numberOfSlots; i++) {
        let childByName = this.window.findChildByName(`slot_img_${i + 1}`);
        if (childByName == null) continue;
        let slotContent = this.recycler.getSlotContent(i);
        if (slotContent == null) {
          childByName.bitmap = new BitmapData(1, 1, true, 16777215);
          continue;
        }
        let furniImageResult = this.getFurniImageResult(slotContent);
        if (furniImageResult?.data != null) {
          this.updateImage(furniImageResult.data, childByName);
        } else {
          if (furniImageResult != null) {
            this._awaitingImages.set(furniImageResult.id, i);
          }
        }
      }
    }
  }
  updateRecycleButton() {
    if (this.disposed || this.window == null || this.recycler == null) return;
    let childByName = this.window.findChildByName("recycler_recycle");
    if (childByName == null) return;
    let t = this.recycler.secondsToWait();
    if (t > 0) {
      childByName.caption =
        this.catalog?.localization?.getLocalizationWithParams("catalog.recycler.button.wait", "", "s", String(t)) ?? "";
    } else {
      childByName.caption = "${catalog.recycler.button.recycle}";
    }
    if (this.recycler.isReadyToRecycle() && !(this._engineAnimator?.isBusy() ?? false) && t <= 0) {
      childByName.enable();
    } else {
      childByName.disable();
    }
    if (this._waitTimer == null && t > 0) {
      this.startTimer();
    }
  }
  imageReady(e, bitmapData) {
    let r = this._awaitingImages.get(e);
    if (r == null) return;
    this._awaitingImages.delete(e);
    let childByName = this.window?.findChildByName(`slot_img_${r + 1}`);
    if (childByName != null) {
      this.updateImage(bitmapData, childByName);
    }
  }
  imageFailed(e) {
    this._awaitingImages.delete(e);
  }
  renderSlotGraphics() {
    let assetBitmapData = this.getAssetBitmapData("ctlg_recycler_slot_bg");
    if (!(assetBitmapData == null || this.recycler == null)) {
      for (let i = 1; i <= this.recycler.numberOfSlots; i++) {
        let childByName = this.window?.findChildByName(`slot_bg_${i}`);
        if (childByName != null) {
          childByName.bitmap = assetBitmapData.clone();
          childByName.procedure = this.onSlotMouseEvent;
          childByName.mouseThreshold = 0;
        }
      }
      for (let i = 1; i <= this.recycler.numberOfSlots; i++) {
        let childByName = this.window?.findChildByName(`slot_img_${i}`);
        if (childByName != null) {
          childByName.bitmap = assetBitmapData.clone();
          childByName.procedure = this.onSlotMouseEvent;
          childByName.mouseThreshold = 0;
        }
      }
    }
  }
  renderDucketCost() {
    if (this.window == null || this.recycler == null) return;
    let childByName = this.window.findChildByName("ducket_cost");
    let childByName2 = this.window.findChildByName("ducket_icon");
    let ducketCost = this.recycler.ducketCost;
    if (!(childByName == null || childByName2 == null)) {
      if (ducketCost === 0) {
        childByName.visible = false;
        childByName2.visible = false;
        return;
      }
      childByName.visible = true;
      childByName2.visible = true;
      childByName.text = String(ducketCost);
    }
  }
  updateImage(bitmapData, bitmapWrapperController) {
    let bitmapData2 = new BitmapData(bitmapWrapperController.width, bitmapWrapperController.height, true, 16777215);
    bitmapData2.fillRect(bitmapData2.rect, 16777215);
    let flashPoint = new FlashPoint(
      (bitmapWrapperController.width - bitmapData.width) / 2,
      (bitmapWrapperController.height - bitmapData.height) / 2,
    );
    bitmapData2.copyPixels(bitmapData, bitmapData.rect, flashPoint, null, null, true);
    bitmapWrapperController.bitmap = bitmapData2;
    bitmapData.dispose();
  }
  getFurniImageResult(furniSlotItem) {
    return this.page?.viewer.roomEngine == null
      ? null
      : furniSlotItem.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
        ? this.page.viewer.roomEngine.getFurnitureIcon(furniSlotItem.typeId, this)
        : furniSlotItem.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? this.page.viewer.roomEngine.getWallItemIcon(furniSlotItem.typeId, this, furniSlotItem.xxxExtra)
          : null;
  }
  get easterEggMode() {
    if (this.recycler == null || this.page?.viewer.roomEngine == null) return false;
    for (let i = 0; i < this.recycler.numberOfSlots; i++) {
      let slotContent = this.recycler.getSlotContent(i);
      if (
        slotContent != null &&
        this.page.viewer.roomEngine.getFurnitureType(slotContent.typeId) === "wf_act_reset_timers"
      )
        return true;
    }
    return false;
  }
  startTimer() {
    this._waitTimer = new Timer(1e3);
    this._waitTimer.addEventListener(TimerEvent.TIMER, this.onTimerTick);
    this._waitTimer.start();
  }
  stopTimer() {
    if (this._waitTimer != null) {
      this._waitTimer.stop();
      this._waitTimer.removeEventListener(TimerEvent.TIMER, this.onTimerTick);
      this._waitTimer = null;
    }
  }
  onTimerTick = __name((e) => {
    this.updateRecycleButton();
    if ((this.recycler?.secondsToWait() ?? 0) <= 0) {
      this.stopTimer();
    }
  }, "onTimerTick");
  onPatFrank = __name((e) => {
    FrankRecyclerEmotion.createFromTemplate(this.emoji2BitmapTemplate).start(this.disabledBorder);
  }, "onPatFrank");
  onMainContainerEvent = __name((e, t) => {
    if (this.page?.viewer == null) return;
    let roomEngine = this.page.viewer.roomEngine;
    if (roomEngine == null) return;
    let selectedObjectData = roomEngine.getSelectedObjectData(roomEngine.activeRoomId);
    switch (e.type) {
      case WindowMouseEvent.OUT:
      case WindowMouseEvent.MOVE:
        this._objectMover?.onMainContainerEvent(e, t, selectedObjectData);
        break;
      case WindowMouseEvent.OVER:
        if (this._objectMover == null) {
          this._objectMover = new CatalogObjectMover();
          this._objectMover.mainContainer = this.window;
          this._objectMover.roomEngine = roomEngine;
        }
        break;
      default:
        break;
    }
    if (this._objectMover != null && this._objectMover.state && roomEngine.getObjectMoverIconSpriteVisible()) {
      roomEngine.setObjectMoverIconSpriteVisible(false);
    }
  }, "onMainContainerEvent");
  onSlotMouseEvent = __name((e, t) => {
    let roomEngine = this.page?.viewer.roomEngine;
    let recycler = this.recycler;
    if (roomEngine == null || recycler == null) return;
    let selectedObjectData = roomEngine.getSelectedObjectData(roomEngine.activeRoomId);
    let window = e.window;
    if (e.type === WindowMouseEvent.UP && window != null && window.name.indexOf("slot_") === 0) {
      let d = Number(window.name.charAt(window.name.length - 1)) - 1;
      if (selectedObjectData != null) {
        if (selectedObjectData.operation !== RoomObjectOperationEnum.OBJECT_PLACE) {
          this.catalog?.windowManager.alert(
            "${generic.alert.title}",
            "${catalog.alert.recycler.inventory}",
            0,
            this.onErrorAlertClose,
          );
          return;
        }
        recycler.placeObjectAtSlot(
          d,
          selectedObjectData.id,
          selectedObjectData.category,
          selectedObjectData.typeId,
          selectedObjectData.instanceData,
        );
      } else recycler.releaseSlot(d);
      roomEngine.cancelRoomObjectInsert();
      this._objectMover?.resetIcon();
      return;
    }
    if (e.type === WindowMouseEvent.MOVE) {
      this.onMainContainerEvent(e, t);
    }
  }, "onSlotMouseEvent");
  onRecycleButtonClick = __name((e) => {
    if (this.recycler != null) {
      if (!this.recycler.hasEnoughDuckets()) {
        this.catalog?.windowManager.alert(
          "${generic.alert.title}",
          "${catalog.alert.notenough.activitypoints.title.0}",
          0,
          this.onErrorAlertClose,
        );
        return;
      }
      this._engineAnimator?.start(this.easterEggMode);
      this.updateRecycleButton();
      this.abortButtonVisible = true;
    }
  }, "onRecycleButtonClick");
  onAbortClick = __name((e) => {
    this.abortButtonVisible = false;
    this._engineAnimator?.stop();
    this.updateRecycleButton();
    globalThis.setTimeout(() => this.resetAnimation(), 650);
  }, "onAbortClick");
  onAnimationComplete = __name(() => {
    if (this.recycler != null) {
      this.recycler.executeRecycler();
      this.recycler.setNextRecycleAllowedTimestamp(getTimer() + this.recycler.timeout * 1e3);
    }
    this.updateRecycleButton();
    globalThis.setTimeout(() => this.resetAnimation(), 1e3);
    this.abortButtonVisible = false;
  }, "onAnimationComplete");
  resetAnimation() {
    this._engineAnimator?.reset();
  }
  set abortButtonVisible(e) {
    let childByName = this.window?.findChildByName("abort_region");
    if (childByName != null) {
      childByName.visible = e;
    }
  }
  get disabledBorder() {
    return this.window?.findChildByName("disabled_border");
  }
  get patFrankButton() {
    return this.window?.findChildByName("pat_frank_btn");
  }
  get emoji2BitmapTemplate() {
    return this.window?.findChildByName("emoji_2_template");
  }
  onErrorAlertClose = __name((e, t) => {
    e?.dispose();
  }, "onErrorAlertClose");
};
