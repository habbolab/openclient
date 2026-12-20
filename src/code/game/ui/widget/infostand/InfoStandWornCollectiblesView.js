var InfoStandWornCollectiblesView = class {
  constructor(widget, border) {
    this._widget = widget;
    this._border = border;
    this._nftTrigger = border.findChildByName("nft_trigger");
    this._ltdTrigger = border.findChildByName("ltd_trigger");
    this._customFooter = border.findChildByName("collectible_footer");
    this._portraitBackground = border.findChildByName("portrait_background");
    this._avatarImageProfileLink = border.findChildByName("avatar_image_profile_link");
    this._avatarImageDefaultHeight = this._avatarImageProfileLink.height;
    this._nftTriggerDefaultX = this._nftTrigger.x;
    this.setAsset(border.findChildByName("nft_icon"), "icon_nft_small");
    this.setAsset(border.findChildByName("ltd_icon"), "icon_ltd");
    for (let r of [this._nftTrigger, this._ltdTrigger]) {
      r.addEventListener(WindowMouseEvent.OVER, () => this.open(r));
      r.addEventListener(WindowMouseEvent.OUT, this.onTriggerMouseOut);
      r.addEventListener(WindowMouseEvent.CLICK, () => {
        if (this._openTrigger === r && this._pinned) {
          this.close();
        } else {
          this.open(r);
          this._pinned = this._openTrigger === r;
        }
      });
    }
  }
  static {
    __name(this, "InfoStandWornCollectiblesView");
  }
  _nftTrigger;
  _ltdTrigger;
  _customFooter;
  _portraitBackground;
  _avatarImageProfileLink;
  _avatarImageDefaultHeight;
  _nftTriggerDefaultX;
  _token = "";
  _ltdItems = [];
  _cardList = null;
  _displayStage = null;
  _openTrigger = null;
  _pinned = false;
  _hideTimer = null;
  update(token, ltdItems) {
    this.close();
    this._token = token;
    this._ltdItems = ltdItems;
    this._nftTrigger.visible = token.length > 0;
    this._ltdTrigger.visible = ltdItems.length > 0;
    this._customFooter.visible = this._nftTrigger.visible || this._ltdTrigger.visible;
    this._portraitBackground.height = this._customFooter.visible ? this._customFooter.y : this._customFooter.bottom;
    this._avatarImageProfileLink.height = this._customFooter.visible
      ? this._customFooter.y - this._avatarImageProfileLink.y
      : this._avatarImageDefaultHeight;
    if (this._nftTrigger.visible && this._ltdTrigger.visible) {
      this._nftTrigger.x = this._nftTriggerDefaultX;
      this._ltdTrigger.x = this._nftTrigger.right;
    } else {
      if (this._customFooter.visible) {
        (this._nftTrigger.visible ? this._nftTrigger : this._ltdTrigger).center();
      }
    }
  }
  close() {
    this.cancelHideTimer();
    this._displayStage?.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this._displayStage?.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
    this._displayStage = null;
    this._cardList?.dispose();
    this._cardList = null;
    this._openTrigger = null;
    this._pinned = false;
  }
  onKeyDown = __name((e) => {
    if (e.keyCode === Keyboard.ESCAPE) {
      this.close();
    }
  }, "onKeyDown");
  onMouseDown = __name((e) => {
    let flashPoint = new FlashPoint(e.stageX, e.stageY);
    if (!this._cardList?.hitTestGlobalPoint(flashPoint) && !this._openTrigger?.hitTestGlobalPoint(flashPoint)) {
      this.close();
    }
  }, "onMouseDown");
  cancelHideTimer = __name(() => {
    if (this._hideTimer != null) {
      clearTimeout(this._hideTimer);
    }
    this._hideTimer = null;
  }, "cancelHideTimer");
  onTriggerMouseOut = __name(() => {
    this.cancelHideTimer();
    if (!this._pinned) {
      this._hideTimer = setTimeout(() => this.close(), 180);
    }
  }, "onTriggerMouseOut");
  open(openTrigger) {
    this.cancelHideTimer();
    if (this._openTrigger === openTrigger) return;
    this.close();
    let content = this._widget.assets?.getAssetByName("worn_collectible_cards")?.content;
    if (content == null) return;
    let r = this._widget.windowManager?.buildFromXML(content);
    if (r == null) return;
    let a = r.removeListItemAt(0);
    this._cardList = r;
    this._openTrigger = openTrigger;
    if (openTrigger === this._nftTrigger) {
      let localization =
        this._widget.localizations?.getLocalization("infostand.text.nft_avatar", "NFT Avatar") ?? "NFT Avatar";
      this.addCard(r, a, localization, "#" + this._token);
    } else
      for (let f of this._ltdItems) {
        let l = f.size > 0 ? f.serial + " / " + f.size : String(f.serial);
        this.addCard(r, a, f.name, l, f.furniId);
      }
    a.dispose();
    let desktop = r.desktop;
    r.height = Math.min(r.scrollableRegion.height, desktop.height);
    let flashRectangle = new FlashRectangle();
    let flashRectangle2 = new FlashRectangle();
    this._border.getGlobalRectangle(flashRectangle);
    openTrigger.getGlobalRectangle(flashRectangle2);
    let c = flashRectangle.left - r.width - 4;
    r.x = Math.max(0, Math.min(c >= 0 ? c : flashRectangle.right + 4, desktop.width - r.width));
    r.y = Math.max(
      0,
      Math.min(Math.round(flashRectangle2.top + (flashRectangle2.height - r.height) / 2), desktop.height - r.height),
    );
    r.addEventListener(WindowMouseEvent.OVER, this.cancelHideTimer);
    r.addEventListener(WindowMouseEvent.OUT, this.onTriggerMouseOut);
    this._displayStage = desktop.getDisplayObject().stage;
    this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
  }
  addCard(e, t, r, a, s) {
    let o = t.clone();
    let childByName = o.findChildByName("item_name");
    let childByName2 = o.findChildByName("serial");
    childByName.text = r;
    childByName.height = Math.ceil(childByName.textHeight) + 4;
    childByName2.text = a;
    childByName2.height = Math.ceil(childByName2.textHeight) + 4;
    let f = childByName.height + childByName2.height;
    o.height = Math.max(o.height, f + 10);
    childByName.y = Math.floor((o.height - f) / 2);
    childByName2.y = childByName.bottom;
    e.addListItem(o);
    let childByName3 = o.findChildByName("icon");
    childByName3.y = Math.floor((o.height - childByName3.height) / 2);
    if (s == null) {
      this.setAsset(childByName3, "icon_nft");
      return;
    }
    childByName3.disposesBitmap = true;
    let b = __name((u) => {
      if (childByName3.disposed) {
        u.dispose();
        return;
      }
      childByName3.zoomX = childByName3.zoomY = Math.min(
        1,
        childByName3.width / u.width,
        childByName3.height / u.height,
      );
      childByName3.bitmap = u;
    }, "paint");
    let furnitureIcon = this._widget.handlerContainer?.roomEngine?.getFurnitureIcon(s, {
      imageReady: __name((u, p) => b(p), "imageReady"),
      imageFailed() {},
    });
    if (furnitureIcon?.data != null) {
      b(furnitureIcon.data);
    }
  }
  setAsset(e, t) {
    e.disposesBitmap = false;
    e.bitmap = this._widget.assets?.getAssetByName(t)?.content;
  }
};
