var StackedAdditionStack = class StackedAdditionStack {
  static {
    __name(this, "StackedAdditionStack");
  }
  static STACK_SPACING = 4;
  _entries = [];
  _bitmap_ = null;
  _disposed = false;
  _layoutAnimating = false;
  _layoutDirty = false;
  _lastHadVisibleEntries = false;
  _requiresAnimationTick = false;
  _sortNeeded = false;
  get isEmpty() {
    return this._entries.length === 0;
  }
  get disposed() {
    return this._disposed;
  }
  get isIdleInvisible() {
    return (
      !this._lastHadVisibleEntries &&
      !this._layoutDirty &&
      !this._layoutAnimating &&
      !this.hasLayoutContributingAdditions()
    );
  }
  get isCachedIdle() {
    return !this._layoutDirty && !this._layoutAnimating && !this._requiresAnimationTick;
  }
  add(stackedAddition, layer, createdAt = 0, configId = 0, variableId = "", stackOrder = 0) {
    for (let entry of this._entries)
      if (entry.addition === stackedAddition) {
        let normalizedVariableId = variableId ?? "";
        if (
          entry.layer !== layer ||
          entry.stackOrder !== stackOrder ||
          entry.createdAt !== createdAt ||
          entry.configId !== configId ||
          entry.variableId !== normalizedVariableId
        ) {
          entry.layer = layer;
          entry.stackOrder = stackOrder | 0;
          entry.createdAt = createdAt;
          entry.configId = configId;
          entry.variableId = normalizedVariableId;
          this._sortNeeded = true;
          this._layoutDirty = true;
          this._requiresAnimationTick = true;
        }
        return;
      }
    this.remove(stackedAddition.id);
    stackedAddition.isPartOfStack = true;
    this._entries.push(new StackedAdditionEntry(stackedAddition, layer, createdAt, configId, variableId, stackOrder));
    this._layoutDirty = true;
    this._sortNeeded = true;
    this._requiresAnimationTick = true;
  }
  remove(additionId) {
    for (let i = this._entries.length - 1; i >= 0; i--) {
      let entry = this._entries[i];
      if (entry.addition.id === additionId) {
        this._entries.splice(i, 1);
        entry.dispose();
        this._layoutDirty = true;
        this._requiresAnimationTick = true;
      }
    }
  }
  get(additionId) {
    for (let entry of this._entries) if (entry.addition.id === additionId) return entry.addition;
    return null;
  }
  getAdditions() {
    let additions = [];
    for (let entry of this._entries) additions.push(entry.addition);
    return additions;
  }
  getAdditionsByType(sample) {
    let additions = [];
    if (sample == null) return additions;
    let qualifiedClassName = getQualifiedClassName(sample);
    for (let entry of this._entries)
      if (getQualifiedClassName(entry.addition) === qualifiedClassName) {
        additions.push(entry.addition);
      }
    return additions;
  }
  update(roomObjectSprite, scale, stackBottomY) {
    for (let entry of this._entries) entry.addition.update(entry.sprite, scale);
    let changed = this.layoutAndCompose(roomObjectSprite, getTimer(), false, stackBottomY | 0);
    this.refreshAnimationTickState();
    return changed;
  }
  animate(roomObjectSprite, stackBottomY) {
    let animated = false;
    if (
      this.isCachedIdle &&
      (!this._lastHadVisibleEntries ||
        (roomObjectSprite != null && roomObjectSprite.visible && roomObjectSprite.asset != null))
    )
      return false;
    for (let entry of this._entries)
      if (entry.addition.animate(entry.sprite)) {
        animated = true;
      }
    if (this.removeFinishedAdditions()) {
      animated = true;
    }
    if (
      !animated &&
      !this._layoutDirty &&
      !this._layoutAnimating &&
      (!this._lastHadVisibleEntries ||
        (roomObjectSprite != null && roomObjectSprite.visible && roomObjectSprite.asset != null))
    ) {
      this.refreshAnimationTickState();
      return false;
    }
    let changed = this.layoutAndCompose(roomObjectSprite, getTimer(), true, stackBottomY | 0) || animated;
    this.refreshAnimationTickState();
    return changed;
  }
  dispose() {
    for (let entry of this._entries) entry.dispose();
    this._entries.length = 0;
    this.disposeBitmap();
    this._disposed = true;
    this._requiresAnimationTick = false;
  }
  layoutAndCompose(roomObjectSprite, currentTime, animating, stackBottomY) {
    let stackedAdditionsBounds = new StackedAdditionsBounds();
    let visibleEntries = [];
    let lastTargetY = 0;
    let lastLayoutEntry = null;
    let changed = false;
    let stillAnimating = false;
    if (roomObjectSprite == null) return false;
    if (this._entries.length === 0) {
      this._layoutDirty = false;
      this._layoutAnimating = false;
      this._lastHadVisibleEntries = false;
      return roomObjectSprite.visible ? ((roomObjectSprite.visible = false), true) : false;
    }
    this.sortEntriesIfNeeded();
    for (let entry of this._entries)
      if (entry.sprite.visible && entry.sprite.asset != null && entry.sprite.alpha > 0) {
        if (entry.addition.contributesToStackLayout) {
          entry.contributesToLayout = true;
          let targetY =
            lastLayoutEntry == null
              ? 0
              : lastTargetY - lastLayoutEntry.sprite.asset.height - StackedAdditionStack.STACK_SPACING;
          if (entry.setTarget(targetY, currentTime)) {
            changed = true;
          }
          if (animating && entry.y.update(currentTime)) {
            changed = true;
          }
          if (entry.needsAnimationTick(currentTime)) {
            stillAnimating = true;
          }
          lastTargetY = targetY;
          lastLayoutEntry = entry;
        } else if (entry.contributesToLayout) {
          entry.contributesToLayout = false;
          if (entry.freezePosition(currentTime)) {
            changed = true;
          }
        }
        visibleEntries.push(entry);
      }
    if (visibleEntries.length === 0) {
      this._layoutDirty = false;
      this._layoutAnimating = false;
      this._lastHadVisibleEntries = false;
      return roomObjectSprite.visible ? ((roomObjectSprite.visible = false), true) : false;
    }
    for (let entry of visibleEntries)
      stackedAdditionsBounds.add(
        entry.sprite.offsetX,
        entry.sprite.offsetY + Math.round(entry.y.value) - entry.sprite.asset.height,
        entry.sprite.asset.width,
        entry.sprite.asset.height,
      );
    this.ensureBitmap(stackedAdditionsBounds.width, stackedAdditionsBounds.height);
    let bitmap_ = this._bitmap_;
    bitmap_.lock();
    try {
      bitmap_.fillRect(bitmap_.rect, 0);
      for (let entry of visibleEntries) this.drawEntry(entry, stackedAdditionsBounds);
    } finally {
      bitmap_.unlock();
    }
    let topEntry = visibleEntries[visibleEntries.length - 1];
    roomObjectSprite.asset = this._bitmap_;
    roomObjectSprite.offsetX = stackedAdditionsBounds.minX;
    roomObjectSprite.offsetY = stackBottomY + stackedAdditionsBounds.minY;
    roomObjectSprite.relativeDepth = topEntry.sprite.relativeDepth;
    roomObjectSprite.alpha = 255;
    roomObjectSprite.visible = true;
    this._layoutDirty = false;
    this._layoutAnimating = stillAnimating;
    this._lastHadVisibleEntries = true;
    return changed;
  }
  drawEntry(stackedAdditionEntry, stackedAdditionsBounds) {
    let asset = stackedAdditionEntry.sprite.asset;
    let x = (stackedAdditionEntry.sprite.offsetX - stackedAdditionsBounds.minX) | 0;
    let y =
      (stackedAdditionEntry.sprite.offsetY +
        Math.round(stackedAdditionEntry.y.value) -
        stackedAdditionsBounds.minY -
        asset.height) |
      0;
    if (stackedAdditionEntry.sprite.alpha >= 255 && stackedAdditionEntry.sprite.blendMode === BlendMode.NORMAL) {
      this._bitmap_.copyPixels(asset, asset.rect, new FlashPoint(x, y), null, null, true);
      return;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.translate(x, y);
    this._bitmap_.draw(
      asset,
      flashMatrix,
      new ColorTransform(1, 1, 1, stackedAdditionEntry.sprite.alpha / 255),
      stackedAdditionEntry.sprite.blendMode,
    );
  }
  removeFinishedAdditions() {
    let removed = false;
    for (let i = this._entries.length - 1; i >= 0; i--) {
      let entry = this._entries[i];
      if (entry.addition.isFinished) {
        this._entries.splice(i, 1);
        entry.dispose();
        removed = true;
        this._layoutDirty = true;
      }
    }
    return removed;
  }
  ensureBitmap(width, height) {
    if (!(this._bitmap_ != null && this._bitmap_.width === width && this._bitmap_.height === height)) {
      this.disposeBitmap();
      this._bitmap_ = new BitmapData(width, height, true, 0);
    }
  }
  disposeBitmap() {
    if (this._bitmap_ != null) {
      this._bitmap_.dispose();
      this._bitmap_ = null;
    }
  }
  sortEntries() {
    this._entries.sort((first, second) => {
      if (first.layer < second.layer) return -1;
      if (first.layer > second.layer) return 1;
      if (first.stackOrder > second.stackOrder) return -1;
      if (first.stackOrder < second.stackOrder) return 1;
      if (first.createdAt < second.createdAt) return -1;
      if (first.createdAt > second.createdAt) return 1;
      if (first.configId < second.configId) return -1;
      if (first.configId > second.configId) return 1;
      let variableOrder = first.variableId.localeCompare(second.variableId);
      return variableOrder !== 0 ? variableOrder : first.addition.id - second.addition.id;
    });
  }
  sortEntriesIfNeeded() {
    if (this._sortNeeded) {
      if (this._entries.length > 1) {
        this.sortEntries();
      }
      this._sortNeeded = false;
    }
  }
  hasLayoutContributingAdditions() {
    for (let entry of this._entries) if (entry.addition.contributesToStackLayout) return true;
    return false;
  }
  refreshAnimationTickState() {
    this._requiresAnimationTick = false;
    for (let entry of this._entries)
      if (entry.addition.requiresAnimationTick) {
        this._requiresAnimationTick = true;
        return;
      }
  }
};
