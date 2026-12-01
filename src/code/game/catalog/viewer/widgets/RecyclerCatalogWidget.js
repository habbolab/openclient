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
    let t = this.window?.parent?.findChildByName(PageLocalization.HEADER_DESCRIPTION);
    if (t != null) {
      t.caption = "${recycler.info.ready}";
    }
    if (this.disabledBorder != null && this.recycler != null) {
      this.disabledBorder.visible = this.recycler.recyclerDisabled;
    }
    this.updateRecycleButton();
  }
  updateSlots() {
    if (!(this.window == null || this.recycler == null)) {
      this._awaitingImages.clear();
      for (let e = 0; e < this.recycler.numberOfSlots; e++) {
        let t = this.window.findChildByName(`slot_img_${e + 1}`);
        if (t == null) continue;
        let r = this.recycler.getSlotContent(e);
        if (r == null) {
          t.bitmap = new BitmapData(1, 1, true, 16777215);
          continue;
        }
        let a = this.getFurniImageResult(r);
        if (a?.data != null) {
          this.updateImage(a.data, t);
        } else {
          if (a != null) {
            this._awaitingImages.set(a.id, e);
          }
        }
      }
    }
  }
  updateRecycleButton() {
    if (this.disposed || this.window == null || this.recycler == null) return;
    let e = this.window.findChildByName("recycler_recycle");
    if (e == null) return;
    let t = this.recycler.secondsToWait();
    if (t > 0) {
      e.caption =
        this.catalog?.localization?.getLocalizationWithParams("catalog.recycler.button.wait", "", "s", String(t)) ?? "";
    } else {
      e.caption = "${catalog.recycler.button.recycle}";
    }
    if (this.recycler.isReadyToRecycle() && !(this._engineAnimator?.isBusy() ?? false) && t <= 0) {
      e.enable();
    } else {
      e.disable();
    }
    if (this._waitTimer == null && t > 0) {
      this.startTimer();
    }
  }
  imageReady(e, t) {
    let r = this._awaitingImages.get(e);
    if (r == null) return;
    this._awaitingImages.delete(e);
    let a = this.window?.findChildByName(`slot_img_${r + 1}`);
    if (a != null) {
      this.updateImage(t, a);
    }
  }
  imageFailed(e) {
    this._awaitingImages.delete(e);
  }
  renderSlotGraphics() {
    let e = this.getAssetBitmapData("ctlg_recycler_slot_bg");
    if (!(e == null || this.recycler == null)) {
      for (let t = 1; t <= this.recycler.numberOfSlots; t++) {
        let r = this.window?.findChildByName(`slot_bg_${t}`);
        if (r != null) {
          r.bitmap = e.clone();
          r.procedure = this.onSlotMouseEvent;
          r.mouseThreshold = 0;
        }
      }
      for (let t = 1; t <= this.recycler.numberOfSlots; t++) {
        let r = this.window?.findChildByName(`slot_img_${t}`);
        if (r != null) {
          r.bitmap = e.clone();
          r.procedure = this.onSlotMouseEvent;
          r.mouseThreshold = 0;
        }
      }
    }
  }
  renderDucketCost() {
    if (this.window == null || this.recycler == null) return;
    let e = this.window.findChildByName("ducket_cost");
    let t = this.window.findChildByName("ducket_icon");
    let r = this.recycler.ducketCost;
    if (!(e == null || t == null)) {
      if (r === 0) {
        e.visible = false;
        t.visible = false;
        return;
      }
      e.visible = true;
      t.visible = true;
      e.text = String(r);
    }
  }
  updateImage(e, t) {
    let r = new BitmapData(t.width, t.height, true, 16777215);
    r.fillRect(r.rect, 16777215);
    let a = new FlashPoint((t.width - e.width) / 2, (t.height - e.height) / 2);
    r.copyPixels(e, e.rect, a, null, null, true);
    t.bitmap = r;
    e.dispose();
  }
  getFurniImageResult(e) {
    return this.page?.viewer.roomEngine == null
      ? null
      : e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
        ? this.page.viewer.roomEngine.getFurnitureIcon(e.typeId, this)
        : e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
          ? this.page.viewer.roomEngine.getWallItemIcon(e.typeId, this, e.xxxExtra)
          : null;
  }
  get easterEggMode() {
    if (this.recycler == null || this.page?.viewer.roomEngine == null) return false;
    for (let e = 0; e < this.recycler.numberOfSlots; e++) {
      let t = this.recycler.getSlotContent(e);
      if (t != null && this.page.viewer.roomEngine.getFurnitureType(t.typeId) === "wf_act_reset_timers") return true;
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
    let r = this.page.viewer.roomEngine;
    if (r == null) return;
    let a = r.getSelectedObjectData(r.activeRoomId);
    switch (e.type) {
      case WindowMouseEvent.OUT:
      case WindowMouseEvent.MOVE:
        this._objectMover?.onMainContainerEvent(e, t, a);
        break;
      case WindowMouseEvent.OVER:
        if (this._objectMover == null) {
          this._objectMover = new CatalogObjectMover();
          this._objectMover.mainContainer = this.window;
          this._objectMover.roomEngine = r;
        }
        break;
      default:
        break;
    }
    if (this._objectMover != null && this._objectMover.state && r.getObjectMoverIconSpriteVisible()) {
      r.setObjectMoverIconSpriteVisible(false);
    }
  }, "onMainContainerEvent");
  onSlotMouseEvent = __name((e, t) => {
    let r = this.page?.viewer.roomEngine;
    let a = this.recycler;
    if (r == null || a == null) return;
    let s = r.getSelectedObjectData(r.activeRoomId);
    let o = e.window;
    if (e.type === WindowMouseEvent.UP && o != null && o.name.indexOf("slot_") === 0) {
      let d = Number(o.name.charAt(o.name.length - 1)) - 1;
      if (s != null) {
        if (s.operation !== RoomObjectOperationEnum.OBJECT_PLACE) {
          this.catalog?.windowManager.alert(
            "${generic.alert.title}",
            "${catalog.alert.recycler.inventory}",
            0,
            this.onErrorAlertClose,
          );
          return;
        }
        a.placeObjectAtSlot(d, s.id, s.category, s.typeId, s.instanceData);
      } else a.releaseSlot(d);
      r.cancelRoomObjectInsert();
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
    let t = this.window?.findChildByName("abort_region");
    if (t != null) {
      t.visible = e;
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
