var InfoStandWornCollectiblesView = class {
  constructor(e, t) {
    this._widget = e;
    this._border = t;
    this._nftTrigger = t.findChildByName("nft_trigger");
    this._ltdTrigger = t.findChildByName("ltd_trigger");
    this._customFooter = t.findChildByName("collectible_footer");
    this._portraitBackground = t.findChildByName("portrait_background");
    this._avatarImageProfileLink = t.findChildByName("avatar_image_profile_link");
    this._avatarImageDefaultHeight = this._avatarImageProfileLink.height;
    this._nftTriggerDefaultX = this._nftTrigger.x;
    this.setAsset(t.findChildByName("nft_icon"), "icon_nft_small");
    this.setAsset(t.findChildByName("ltd_icon"), "icon_ltd");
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
  update(e, t) {
    this.close();
    this._token = e;
    this._ltdItems = t;
    this._nftTrigger.visible = e.length > 0;
    this._ltdTrigger.visible = t.length > 0;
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
    let t = new FlashPoint(e.stageX, e.stageY);
    if (!this._cardList?.hitTestGlobalPoint(t) && !this._openTrigger?.hitTestGlobalPoint(t)) {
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
  open(e) {
    this.cancelHideTimer();
    if (this._openTrigger === e) return;
    this.close();
    let t = this._widget.assets?.getAssetByName("worn_collectible_cards")?.content;
    if (t == null) return;
    let r = this._widget.windowManager?.buildFromXML(t);
    if (r == null) return;
    let a = r.removeListItemAt(0);
    this._cardList = r;
    this._openTrigger = e;
    if (e === this._nftTrigger) {
      let f = this._widget.localizations?.getLocalization("infostand.text.nft_avatar", "NFT Avatar") ?? "NFT Avatar";
      this.addCard(r, a, f, "#" + this._token);
    } else
      for (let f of this._ltdItems) {
        let l = f.size > 0 ? f.serial + " / " + f.size : String(f.serial);
        this.addCard(r, a, f.name, l, f.furniId);
      }
    a.dispose();
    let s = r.desktop;
    r.height = Math.min(r.scrollableRegion.height, s.height);
    let o = new FlashRectangle();
    let d = new FlashRectangle();
    this._border.getGlobalRectangle(o);
    e.getGlobalRectangle(d);
    let c = o.left - r.width - 4;
    r.x = Math.max(0, Math.min(c >= 0 ? c : o.right + 4, s.width - r.width));
    r.y = Math.max(0, Math.min(Math.round(d.top + (d.height - r.height) / 2), s.height - r.height));
    r.addEventListener(WindowMouseEvent.OVER, this.cancelHideTimer);
    r.addEventListener(WindowMouseEvent.OUT, this.onTriggerMouseOut);
    this._displayStage = s.getDisplayObject().stage;
    this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
  }
  addCard(e, t, r, a, s) {
    let o = t.clone();
    let d = o.findChildByName("item_name");
    let c = o.findChildByName("serial");
    d.text = r;
    d.height = Math.ceil(d.textHeight) + 4;
    c.text = a;
    c.height = Math.ceil(c.textHeight) + 4;
    let f = d.height + c.height;
    o.height = Math.max(o.height, f + 10);
    d.y = Math.floor((o.height - f) / 2);
    c.y = d.bottom;
    e.addListItem(o);
    let l = o.findChildByName("icon");
    l.y = Math.floor((o.height - l.height) / 2);
    if (s == null) {
      this.setAsset(l, "icon_nft");
      return;
    }
    l.disposesBitmap = true;
    let b = __name((u) => {
      if (l.disposed) {
        u.dispose();
        return;
      }
      l.zoomX = l.zoomY = Math.min(1, l.width / u.width, l.height / u.height);
      l.bitmap = u;
    }, "paint");
    let _ = this._widget.handlerContainer?.roomEngine?.getFurnitureIcon(s, {
      imageReady: __name((u, p) => b(p), "imageReady"),
      imageFailed() {},
    });
    if (_?.data != null) {
      b(_.data);
    }
  }
  setAsset(e, t) {
    e.disposesBitmap = false;
    e.bitmap = this._widget.assets?.getAssetByName(t)?.content;
  }
};
