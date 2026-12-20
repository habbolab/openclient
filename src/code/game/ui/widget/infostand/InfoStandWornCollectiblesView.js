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
    for (let trigger of [this._nftTrigger, this._ltdTrigger]) {
      trigger.addEventListener(WindowMouseEvent.OVER, () => this.open(trigger));
      trigger.addEventListener(WindowMouseEvent.OUT, this.onTriggerMouseOut);
      trigger.addEventListener(WindowMouseEvent.CLICK, () => {
        if (this._openTrigger === trigger && this._pinned) {
          this.close();
        } else {
          this.open(trigger);
          this._pinned = this._openTrigger === trigger;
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
  onKeyDown = __name((event) => {
    if (event.keyCode === Keyboard.ESCAPE) {
      this.close();
    }
  }, "onKeyDown");
  onMouseDown = __name((event) => {
    let flashPoint = new FlashPoint(event.stageX, event.stageY);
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
    let cardList = this._widget.windowManager?.buildFromXML(content);
    if (cardList == null) return;
    let cardTemplate = cardList.removeListItemAt(0);
    this._cardList = cardList;
    this._openTrigger = openTrigger;
    if (openTrigger === this._nftTrigger) {
      let localization =
        this._widget.localizations?.getLocalization("infostand.text.nft_avatar", "NFT Avatar") ?? "NFT Avatar";
      this.addCard(cardList, cardTemplate, localization, "#" + this._token);
    } else
      for (let ltdItem of this._ltdItems) {
        let serialText = ltdItem.size > 0 ? ltdItem.serial + " / " + ltdItem.size : String(ltdItem.serial);
        this.addCard(cardList, cardTemplate, ltdItem.name, serialText, ltdItem.furniId);
      }
    cardTemplate.dispose();
    let desktop = cardList.desktop;
    cardList.height = Math.min(cardList.scrollableRegion.height, desktop.height);
    let flashRectangle = new FlashRectangle();
    let flashRectangle2 = new FlashRectangle();
    this._border.getGlobalRectangle(flashRectangle);
    openTrigger.getGlobalRectangle(flashRectangle2);
    let preferredX = flashRectangle.left - cardList.width - 4;
    cardList.x = Math.max(
      0,
      Math.min(preferredX >= 0 ? preferredX : flashRectangle.right + 4, desktop.width - cardList.width),
    );
    cardList.y = Math.max(
      0,
      Math.min(
        Math.round(flashRectangle2.top + (flashRectangle2.height - cardList.height) / 2),
        desktop.height - cardList.height,
      ),
    );
    cardList.addEventListener(WindowMouseEvent.OVER, this.cancelHideTimer);
    cardList.addEventListener(WindowMouseEvent.OUT, this.onTriggerMouseOut);
    this._displayStage = desktop.getDisplayObject().stage;
    this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
  }
  addCard(cardList, template, title, serialText, furniId) {
    let card = template.clone();
    let childByName = card.findChildByName("item_name");
    let childByName2 = card.findChildByName("serial");
    childByName.text = title;
    childByName.height = Math.ceil(childByName.textHeight) + 4;
    childByName2.text = serialText;
    childByName2.height = Math.ceil(childByName2.textHeight) + 4;
    let textHeight = childByName.height + childByName2.height;
    card.height = Math.max(card.height, textHeight + 10);
    childByName.y = Math.floor((card.height - textHeight) / 2);
    childByName2.y = childByName.bottom;
    cardList.addListItem(card);
    let childByName3 = card.findChildByName("icon");
    childByName3.y = Math.floor((card.height - childByName3.height) / 2);
    if (furniId == null) {
      this.setAsset(childByName3, "icon_nft");
      return;
    }
    childByName3.disposesBitmap = true;
    let paintIcon = __name((u) => {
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
    let furnitureIcon = this._widget.handlerContainer?.roomEngine?.getFurnitureIcon(furniId, {
      imageReady: __name((u, image) => paintIcon(image), "imageReady"),
      imageFailed() {},
    });
    if (furnitureIcon?.data != null) {
      paintIcon(furnitureIcon.data);
    }
  }
  setAsset(iconWindow, assetName) {
    iconWindow.disposesBitmap = false;
    iconWindow.bitmap = this._widget.assets?.getAssetByName(assetName)?.content;
  }
};
