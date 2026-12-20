var AvatarImageCache = class AvatarImageCache {
  static {
    __name(this, "AvatarImageCache");
  }
  static DEFAULT_MAX_CACHE_STORAGE_TIME_MS = 6e4;
  static NAME_SEPARATOR = "_";
  static DEF_SEPARATOR = ".";
  static BASE_ACTION = "std";
  static LAY_BASE_ACTION = "lay";
  static PART_FACE = "fc";
  static PART_EYES = "ey";
  static PART_RIGHT_ITEM = "ri";
  static ACTION_WAVE = "wav";
  static ACTION_DRINK = "drk";
  static ACTION_BLOW = "blw";
  static ACTION_SIGN = "sig";
  static ACTION_RESPECT = "respect";
  static _partNameBuffer = null;
  static _partNameArray = null;
  static _numberStrings = null;
  static _untrimmedTextureCache = new WeakMap();
  _avatarStructure;
  _avatar;
  _assets;
  _scale;
  _cache = new HabboMap();
  _canvas = null;
  _disposed = false;
  _geometryType = "";
  _unionImages = [];
  _colorTransform = new ColorTransform();
  _matrix = new FlashMatrix();
  _serverRenderData = [];
  _largeScaledSmall = false;
  _baseAction = AvatarImageCache.BASE_ACTION;
  _cachedPartName = "";
  _cachedPartAsset = null;
  constructor(avatarStructure, avatar, assets, scale, largeScaledSmall) {
    this._avatarStructure = avatarStructure;
    this._avatar = avatar;
    this._assets = assets;
    this._scale = scale;
    this._largeScaledSmall = largeScaledSmall;
    if (AvatarImageCache._partNameBuffer == null) {
      AvatarImageCache._partNameBuffer = new ByteStringBuffer();
    }
    if (AvatarImageCache._partNameArray == null) {
      AvatarImageCache._partNameArray = [
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
        AvatarImageCache.NAME_SEPARATOR,
        null,
      ];
    }
    if (AvatarImageCache._numberStrings == null) {
      AvatarImageCache._numberStrings = [];
      for (let i = 0; i < 1e4; i++) AvatarImageCache._numberStrings.push(i.toString());
    }
  }
  dispose() {
    if (!this._disposed) {
      this._avatarStructure = null;
      this._avatar = null;
      this._assets = null;
      for (let e of this._cache.getKeys()) this._cache.getValue(e)?.dispose();
      this._cache.dispose();
      this._canvas = null;
      this._disposed = true;
    }
  }
  reset() {
    for (let e of this._cache.getKeys()) this._cache.getValue(e)?.dispose();
    this._cache.reset();
    this._canvas = null;
    this._baseAction = AvatarImageCache.BASE_ACTION;
  }
  disposeInactiveActions(e = AvatarImageCache.DEFAULT_MAX_CACHE_STORAGE_TIME_MS) {
    let timer = getTimer();
    for (let r of this._cache.getKeys()) this._cache.getValue(r)?.disposeActions(e, timer);
  }
  resetBodyPartCache(activeActionData) {
    for (let t of this._cache.getValues()) t?.setAction(activeActionData, 0);
  }
  setDirection(e, t) {
    let bodyPartsUnordered = this._avatarStructure?.getBodyPartsUnordered(e) ?? [];
    for (let a of bodyPartsUnordered) this.getBodyPartCache(a)?.setDirection(t);
  }
  setAction(activeActionData, t) {
    let activeBodyPartIds = this._avatarStructure?.getActiveBodyPartIds(activeActionData, this._avatar) ?? [];
    for (let a of activeBodyPartIds) this.getBodyPartCache(a)?.setAction(activeActionData, t);
  }
  setGeometryType(geometryType) {
    if (this._geometryType !== geometryType) {
      if (
        (this._geometryType === GeometryType.SITTING && geometryType === GeometryType.VERTICAL) ||
        (this._geometryType === GeometryType.VERTICAL && geometryType === GeometryType.SITTING) ||
        this._geometryType === GeometryType.SNOWSTORMHORIZONTAL ||
        geometryType === GeometryType.SNOWSTORMHORIZONTAL
      ) {
        this._geometryType = geometryType;
        this._canvas = null;
        this._baseAction = this.getDefaultActionFromGeometryType(this._geometryType);
        return;
      }
      this.disposeInactiveActions(0);
      this._geometryType = geometryType;
      this._canvas = null;
      this._baseAction = this.getDefaultActionFromGeometryType(this._geometryType);
    }
  }
  resolveFrameForAction(e, t) {
    let r = e.definition?.startFromFrameZero ? t - e.startFrame : t;
    if (
      e.actionParameter === AvatarAction.SNOWWAR_DIE_HOLD_PARAMETER &&
      (e.actionType === AvatarAction.POSTURE_SNOWWAR_DIE_FRONT ||
        e.actionType === AvatarAction.POSTURE_SNOWWAR_DIE_BACK)
    ) {
      let a = Math.max(0, (this._avatarStructure?.maxFrames([e]) ?? 1) - 1);
      return Math.min(r, a);
    }
    return r;
  }
  getImageContainer(e, t, r = false) {
    let a = this.getBodyPartCache(e);
    if (a == null) {
      a = new AvatarImageBodyPartCache();
      this._cache.add(e, a);
    }
    let s = a.getDirection();
    let o = t;
    let d = a.getAction();
    let c = d;
    let f = [];
    let l = new Map();
    let b = new FlashPoint();
    if (c == null || c.definition == null) return null;
    o = this.resolveFrameForAction(c, o);
    if (c.definition.isAnimation) {
      let I = s;
      let animation = this._avatarStructure?.getAnimation(
        `${c.definition.state}${AvatarImageCache.DEF_SEPARATOR}${c.actionParameter}`,
      );
      let W = t - c.startFrame;
      if (animation != null) {
        let layerData = animation.getLayerData(W, e, c.overridingAction);
        if (layerData != null) {
          I = s + layerData.directionOffset;
          if (layerData.directionOffset < 0) {
            if (I < 0) {
              I = 8 + I;
            } else {
              if (I > 7) {
                I = 8 - I;
              }
            }
          } else {
            if (I < 0) {
              I += 8;
            } else {
              if (I > 7) {
                I -= 8;
              }
            }
          }
          if (this._scale === AvatarScaleType.LARGE) {
            b = new FlashPoint(layerData.dx, layerData.dy);
          } else {
            b = new FlashPoint(layerData.dx / 2, layerData.dy / 2);
          }
          if (!layerData._frameSourceIsCounter) {
            o = layerData.animationFrame;
          }
          if (layerData.action != null) {
            c = layerData.action;
          }
          if (layerData.type === AnimationLayerData.TYPE_BODYPART) {
            if (layerData.action != null) {
              d = layerData.action;
            }
            s = I;
          } else {
            if (layerData.type === AnimationLayerData.TYPE_FX) {
              s = I;
            }
          }
          l = new Map();
          for (let k of layerData.items.getKeys()) {
            let value = layerData.items.getValue(k);
            if (value != null) {
              l.set(k, value);
            }
          }
        }
        f.push(...animation.removeData);
      }
    }
    let _ = d ?? c;
    let u = a.getActionCache(_);
    if (u == null || r) {
      u = new AvatarImageActionCache();
      a.updateActionCache(_, u);
    }
    let p = u.getDirectionCache(s);
    if (p == null || r) {
      let parts =
        this._avatarStructure?.getParts(e, this._avatar?.getFigure(), _, this._geometryType, s, f, this._avatar, l) ??
        null;
      if (parts == null) return null;
      p = new AvatarImageDirectionCache(parts);
      u.updateDirectionCache(s, p);
    }
    let frameBodyPartOffset = this._avatarStructure?.getFrameBodyPartOffset(_, s, o, e) ?? new FlashPoint();
    let v = b.add(frameBodyPartOffset);
    let w = p.getImageContainer(o);
    if (w == null || r) {
      let length = this._serverRenderData.length;
      w = this.renderBodyPart(s, p.getPartList(), o, c, r);
      if (r)
        for (let i = length; i < this._serverRenderData.length; i++) {
          let W = this._serverRenderData[i];
          W.x += v.x;
          W.y += v.y;
        }
      if (w != null && !r && w.isCacheable) p.updateImageContainer(w, o);
      else if (w == null) return null;
    }
    w.offset = v;
    return w;
  }
  getNativeImageContainer(e, t, r = false) {
    let a = this.getBodyPartCache(e);
    if (a == null) {
      a = new AvatarImageBodyPartCache();
      this._cache.add(e, a);
    }
    let s = a.getDirection();
    let o = t;
    let d = a.getAction();
    let c = d;
    let f = [];
    let l = new Map();
    let b = new FlashPoint();
    if (c == null || c.definition == null) return null;
    o = this.resolveFrameForAction(c, o);
    if (c.definition.isAnimation) {
      let w = s;
      let animation = this._avatarStructure?.getAnimation(
        `${c.definition.state}${AvatarImageCache.DEF_SEPARATOR}${c.actionParameter}`,
      );
      let C = t - c.startFrame;
      if (animation != null) {
        let layerData = animation.getLayerData(C, e, c.overridingAction);
        if (layerData != null) {
          w = s + layerData.directionOffset;
          if (layerData.directionOffset < 0) {
            if (w < 0) {
              w = 8 + w;
            } else {
              if (w > 7) {
                w = 8 - w;
              }
            }
          } else {
            if (w < 0) {
              w += 8;
            } else {
              if (w > 7) {
                w -= 8;
              }
            }
          }
          if (this._scale === AvatarScaleType.LARGE) {
            b = new FlashPoint(layerData.dx, layerData.dy);
          } else {
            b = new FlashPoint(layerData.dx / 2, layerData.dy / 2);
          }
          if (!layerData._frameSourceIsCounter) {
            o = layerData.animationFrame;
          }
          if (layerData.action != null) {
            c = layerData.action;
          }
          if (layerData.type === AnimationLayerData.TYPE_BODYPART) {
            if (layerData.action != null) {
              d = layerData.action;
            }
            s = w;
          } else {
            if (layerData.type === AnimationLayerData.TYPE_FX) {
              s = w;
            }
          }
          l = new Map();
          for (let T of layerData.items.getKeys()) {
            let value = layerData.items.getValue(T);
            if (value != null) {
              l.set(T, value);
            }
          }
        }
        f.push(...animation.removeData);
      }
    }
    let _ = d ?? c;
    let u = a.getActionCache(_);
    if (u == null || r) {
      u = new AvatarImageActionCache();
      a.updateActionCache(_, u);
    }
    let p = u.getDirectionCache(s);
    if (p == null || r) {
      let parts =
        this._avatarStructure?.getParts(e, this._avatar?.getFigure(), _, this._geometryType, s, f, this._avatar, l) ??
        null;
      if (parts == null) return null;
      p = new AvatarImageDirectionCache(parts);
      u.updateDirectionCache(s, p);
    }
    let m = p.getNativeImageContainer(o);
    if (m == null || r) {
      m = this.renderBodyPartNative(s, p.getPartList(), o, c, r);
      if (m != null && !r && m.isCacheable) p.updateNativeImageContainer(m, o);
      else if (m == null) return null;
    }
    let frameBodyPartOffset = this._avatarStructure?.getFrameBodyPartOffset(_, s, o, e) ?? new FlashPoint();
    m.offset = b.add(frameBodyPartOffset);
    return m;
  }
  getServerRenderData() {
    let serverRenderData = this._serverRenderData;
    this._serverRenderData = [];
    return serverRenderData;
  }
  getBodyPartCache(e) {
    let t = this._cache.getValue(e) ?? null;
    if (t == null) {
      t = new AvatarImageBodyPartCache();
      this._cache.add(e, t);
    }
    return t;
  }
  renderBodyPart(e, t, r, activeActionData, s = false) {
    if (t.length === 0 || !this.ensureCanvas()) return null;
    let o = AvatarDirectionAngle.DIRECTION_IS_FLIPPED[e] ?? false;
    let d = activeActionData.definition?.assetPartDefinition ?? "";
    let c = true;
    let f = null;
    for (let i = t.length - 1; i >= 0; i--) {
      let v = t[i];
      if (
        v == null ||
        (e === 7 && (v.partType === AvatarImageCache.PART_FACE || v.partType === AvatarImageCache.PART_EYES)) ||
        (v.partType === AvatarImageCache.PART_RIGHT_ITEM && (v.partId == null || v.partId === ""))
      )
        continue;
      let w = v.partType;
      let partId = v.partId ?? "";
      let frameDefinition = v.getFrameDefinition(r);
      let W = 0;
      if (frameDefinition != null) {
        W = frameDefinition.number;
        if (frameDefinition.assetPartDefinition != null && frameDefinition.assetPartDefinition.length > 0) {
          d = frameDefinition.assetPartDefinition;
        }
      } else {
        W = v.getFrameIndex(r);
      }
      let T = e;
      let k = false;
      if (o) {
        if (
          (d === AvatarImageCache.ACTION_WAVE &&
            [
              AvatarFigurePartType.LEFT_HAND,
              AvatarFigurePartType.LEFT_SLEEVE,
              AvatarFigurePartType.LEFT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_LEFT,
            ].includes(w)) ||
          (d === AvatarImageCache.ACTION_DRINK &&
            [
              AvatarFigurePartType.RIGHT_HAND,
              AvatarFigurePartType.RIGHT_SLEEVE,
              AvatarFigurePartType.RIGHT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_RIGHT,
            ].includes(w)) ||
          (d === AvatarImageCache.ACTION_BLOW && w === AvatarFigurePartType.RIGHT_HAND) ||
          (d === AvatarImageCache.ACTION_SIGN && w === AvatarFigurePartType.LEFT_HAND) ||
          (d === AvatarImageCache.ACTION_RESPECT && w === AvatarFigurePartType.LEFT_HAND) ||
          w === AvatarFigurePartType.RIGHT_HAND_ITEM ||
          w === AvatarFigurePartType.LEFT_HAND_ITEM ||
          w === AvatarFigurePartType.CHEST_PRINT
        ) {
          k = true;
        } else {
          if (e === 4) {
            T = 2;
          } else {
            if (e === 5) {
              T = 1;
            } else {
              if (e === 6) {
                T = 0;
              }
            }
          }
          if (v.flippedPartType !== w) {
            w = v.flippedPartType;
          }
        }
      }
      let S = this.tryResolveAsset(d, w, partId, T, W);
      let cachedPartName = this._cachedPartName;
      if (S == null) continue;
      let content = S.content;
      if (content == null) {
        c = false;
        continue;
      }
      let X = false;
      if (v.isColorable && v.color != null) {
        let colorTransform = v.color.colorTransform;
        if (colorTransform == null) continue;
        this._colorTransform.redMultiplier = colorTransform.redMultiplier;
        this._colorTransform.greenMultiplier = colorTransform.greenMultiplier;
        this._colorTransform.blueMultiplier = colorTransform.blueMultiplier;
        this._colorTransform.alphaMultiplier = colorTransform.alphaMultiplier;
        this._colorTransform.redOffset = colorTransform.redOffset;
        this._colorTransform.greenOffset = colorTransform.greenOffset;
        this._colorTransform.blueOffset = colorTransform.blueOffset;
        this._colorTransform.alphaOffset = colorTransform.alphaOffset;
        X = true;
      } else {
        this._colorTransform.redMultiplier = 1;
        this._colorTransform.greenMultiplier = 1;
        this._colorTransform.blueMultiplier = 1;
        this._colorTransform.alphaMultiplier = 1;
        this._colorTransform.redOffset = 0;
        this._colorTransform.greenOffset = 0;
        this._colorTransform.blueOffset = 0;
        this._colorTransform.alphaOffset = 0;
      }
      if (v.isBlendable) {
        this._colorTransform.concat(v.blendTransform);
        X = true;
      }
      let Y = S.offset.clone();
      if (k) {
        Y.x += this._scale === AvatarScaleType.LARGE ? 65 : 31;
      }
      let te = null;
      if (X) {
        te = new ColorTransform();
        te.concat(this._colorTransform);
      }
      if (s) {
        let roomObjectSpriteData = new RoomObjectSpriteData();
        roomObjectSpriteData.name = this._assets?.getAssetName(cachedPartName) ?? cachedPartName;
        roomObjectSpriteData.x = -Y.x - 33;
        roomObjectSpriteData.y = -Y.y;
        roomObjectSpriteData.z = this._serverRenderData.length * -1e-4;
        roomObjectSpriteData.width = S.rectangle.width;
        roomObjectSpriteData.height = S.rectangle.height;
        roomObjectSpriteData.flipH = k;
        if (d === "lay") {
          roomObjectSpriteData.x += 53;
        }
        if (o) {
          roomObjectSpriteData.flipH = !roomObjectSpriteData.flipH;
          if (roomObjectSpriteData.flipH) {
            roomObjectSpriteData.x = -roomObjectSpriteData.x - content.width;
          } else {
            roomObjectSpriteData.x += 65;
          }
        }
        if (v.isColorable && te != null) {
          roomObjectSpriteData.color = `0x${AvatarImageCache.convertColorToHex(te.redMultiplier)}${AvatarImageCache.convertColorToHex(te.greenMultiplier)}${AvatarImageCache.convertColorToHex(te.blueMultiplier)}`;
        }
        this._serverRenderData.push(roomObjectSpriteData);
      }
      if (v.partType === AvatarImageCache.PART_FACE) {
        f = Y.clone();
      }
      this._unionImages.push(new AvatarImageData(content, S.rectangle, Y, k, te));
    }
    if (this._unionImages.length === 0) return null;
    let unionImage = this.createUnionImage(this._unionImages, o);
    if (!this.ensureCanvas()) return null;
    let b = this._scale === AvatarScaleType.LARGE ? this._canvas.height - 16 : this._canvas.height - 8;
    let _ = unionImage.regPoint;
    if (this._largeScaledSmall) {
      _ = new FlashPoint(_.x / 2, _.y / 2);
    }
    let flashPoint = new FlashPoint(-_.x, b - _.y);
    for (
      o && d !== "lay" && (flashPoint.x += this._scale === AvatarScaleType.LARGE ? 67 : 31);
      this._unionImages.length > 0;
    )
      this._unionImages.pop()?.dispose();
    let p = unionImage.bitmap;
    return p == null
      ? (unionImage.dispose(), null)
      : (this._largeScaledSmall && (p = BitmapHelper.resampleBitmapData(p, 0.5)),
        new AvatarImageBodyPartContainer(p, flashPoint, c, f));
  }
  renderBodyPartNative(e, t, r, a, s = false) {
    if (t.length === 0 || !this.ensureCanvas()) return null;
    let o = AvatarDirectionAngle.DIRECTION_IS_FLIPPED[e] ?? false;
    let d = a.definition?.assetPartDefinition ?? "";
    let c = true;
    let f = null;
    let l = [];
    for (let i = t.length - 1; i >= 0; i--) {
      let v = t[i];
      if (
        v == null ||
        (e === 7 && (v.partType === AvatarImageCache.PART_FACE || v.partType === AvatarImageCache.PART_EYES)) ||
        (v.partType === AvatarImageCache.PART_RIGHT_ITEM && (v.partId == null || v.partId === ""))
      )
        continue;
      let w = v.partType;
      let partId = v.partId ?? "";
      let frameDefinition = v.getFrameDefinition(r);
      let W = 0;
      if (frameDefinition != null) {
        W = frameDefinition.number;
        if (frameDefinition.assetPartDefinition != null && frameDefinition.assetPartDefinition.length > 0) {
          d = frameDefinition.assetPartDefinition;
        }
      } else {
        W = v.getFrameIndex(r);
      }
      let T = e;
      let k = false;
      if (o) {
        if (
          (d === AvatarImageCache.ACTION_WAVE &&
            [
              AvatarFigurePartType.LEFT_HAND,
              AvatarFigurePartType.LEFT_SLEEVE,
              AvatarFigurePartType.LEFT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_LEFT,
            ].includes(w)) ||
          (d === AvatarImageCache.ACTION_DRINK &&
            [
              AvatarFigurePartType.RIGHT_HAND,
              AvatarFigurePartType.RIGHT_SLEEVE,
              AvatarFigurePartType.RIGHT_COAT_SLEEVE,
              AvatarFigurePartType.MISC_RIGHT,
            ].includes(w)) ||
          (d === AvatarImageCache.ACTION_BLOW && w === AvatarFigurePartType.RIGHT_HAND) ||
          (d === AvatarImageCache.ACTION_SIGN && w === AvatarFigurePartType.LEFT_HAND) ||
          (d === AvatarImageCache.ACTION_RESPECT && w === AvatarFigurePartType.LEFT_HAND) ||
          w === AvatarFigurePartType.RIGHT_HAND_ITEM ||
          w === AvatarFigurePartType.LEFT_HAND_ITEM ||
          w === AvatarFigurePartType.CHEST_PRINT
        ) {
          k = true;
        } else {
          if (e === 4) {
            T = 2;
          } else {
            if (e === 5) {
              T = 1;
            } else {
              if (e === 6) {
                T = 0;
              }
            }
          }
          if (v.flippedPartType !== w) {
            w = v.flippedPartType;
          }
        }
      }
      let S = this.tryResolveAsset(d, w, partId, T, W);
      let cachedPartName = this._cachedPartName;
      if (S == null) continue;
      let untrimmedTexture = AvatarImageCache.getUntrimmedTexture(S.nativeTexture);
      if (untrimmedTexture == null) {
        c = false;
        continue;
      }
      let flashRectangle = new FlashRectangle(
        0,
        0,
        Math.max(1, Math.round(untrimmedTexture.width)),
        Math.max(1, Math.round(untrimmedTexture.height)),
      );
      let Y = 1;
      let te = 16777215;
      if (v.isColorable && v.color?.colorTransform != null) {
        Y *= v.color.colorTransform.alphaMultiplier;
        te = AvatarImageCache.multiplyTints(te, AvatarImageCache.colorTransformToTint(v.color.colorTransform));
      }
      if (v.isBlendable) {
        Y *= v.blendTransform.alphaMultiplier;
        te = AvatarImageCache.multiplyTints(te, AvatarImageCache.colorTransformToTint(v.blendTransform));
      }
      let J = S.offset.clone();
      if (k) {
        J.x += this._scale === AvatarScaleType.LARGE ? 65 : 31;
      }
      if (s) {
        let roomObjectSpriteData = new RoomObjectSpriteData();
        roomObjectSpriteData.name = this._assets?.getAssetName(cachedPartName) ?? cachedPartName;
        roomObjectSpriteData.x = -J.x - 33;
        roomObjectSpriteData.y = -J.y;
        roomObjectSpriteData.z = this._serverRenderData.length * -1e-4;
        roomObjectSpriteData.width = S.rectangle.width;
        roomObjectSpriteData.height = S.rectangle.height;
        roomObjectSpriteData.flipH = k;
        if (d === "lay") {
          roomObjectSpriteData.x += 53;
        }
        if (o) {
          roomObjectSpriteData.flipH = !roomObjectSpriteData.flipH;
          if (roomObjectSpriteData.flipH) {
            roomObjectSpriteData.x = -roomObjectSpriteData.x - Math.round(flashRectangle.width);
          } else {
            roomObjectSpriteData.x += 65;
          }
        }
        if (te !== 16777215) {
          roomObjectSpriteData.color = `0x${te.toString(16).padStart(6, "0")}`;
        }
        this._serverRenderData.push(roomObjectSpriteData);
      }
      if (v.partType === AvatarImageCache.PART_FACE) {
        f = J.clone();
      }
      l.push({
        texture: untrimmedTexture,
        rect: flashRectangle,
        regPoint: AvatarImageCache.resolveRegPoint(J, flashRectangle, k),
        flipH: k,
        tint: te,
        alpha: Y,
        offsetRect: AvatarImageCache.resolveOffsetRect(J, flashRectangle, k),
      });
    }
    if (l.length === 0) return null;
    let b = this.renderPartsToTexture(l, o);
    if (b == null || !this.ensureCanvas()) return null;
    let _ = this._scale === AvatarScaleType.LARGE ? this._canvas.height - 16 : this._canvas.height - 8;
    let regPoint = b.regPoint;
    let flashPoint = new FlashPoint(-regPoint.x, _ - regPoint.y);
    if (o && d !== "lay") {
      flashPoint.x += this._scale === AvatarScaleType.LARGE ? 67 : 31;
    }
    return new AvatarImageBodyPartContainer(null, flashPoint, c, f, b.texture, true);
  }
  ensureCanvas() {
    return !(
      this._canvas == null &&
      ((this._canvas = this._avatarStructure?.getCanvas(this._scale, this._geometryType) ?? null), this._canvas == null)
    );
  }
  tryResolveAsset(e, t, r, a, s) {
    let o = this._largeScaledSmall ? AvatarScaleType.LARGE : this._scale;
    let partNameArray = AvatarImageCache._partNameArray;
    partNameArray[0] = o;
    partNameArray[2] = e;
    partNameArray[4] = t;
    partNameArray[6] = r;
    partNameArray[8] = AvatarImageCache._numberStrings[a] ?? a.toString();
    partNameArray[10] = AvatarImageCache._numberStrings[s] ?? s.toString();
    return this.tryGetAssetWithArray(partNameArray)
      ? this._cachedPartAsset
      : ((partNameArray[10] = AvatarImageCache._numberStrings[0]),
        this.tryGetAssetWithArray(partNameArray)
          ? this._cachedPartAsset
          : ((partNameArray[2] = this._baseAction),
            (partNameArray[10] = AvatarImageCache._numberStrings[s] ?? s.toString()),
            this.tryGetAssetWithArray(partNameArray)
              ? this._cachedPartAsset
              : ((partNameArray[10] = AvatarImageCache._numberStrings[0]),
                this.tryGetAssetWithArray(partNameArray) ? this._cachedPartAsset : null)));
  }
  tryGetAssetWithArray(e) {
    let partNameBuffer = AvatarImageCache._partNameBuffer;
    partNameBuffer.length = 0;
    partNameBuffer.appendStringArray(e);
    this._cachedPartName = partNameBuffer.toString();
    this._cachedPartAsset = TypeCast.as({
      value: this._assets?.getAssetByName(this._cachedPartName) ?? null,
      classType: BitmapDataAsset,
    });
    return this._cachedPartAsset != null;
  }
  getDefaultActionFromGeometryType(e) {
    return e === GeometryType.HORIZONTAL ? AvatarImageCache.LAY_BASE_ACTION : AvatarImageCache.BASE_ACTION;
  }
  static convertColorToHex(e) {
    let t = Math.round(e * 255).toString(16);
    if (t.length < 2) {
      t = `0${t}`;
    }
    return t;
  }
  renderPartsToTexture(e, t) {
    let r = new FlashRectangle();
    for (let l of e) r = r.union(l.offsetRect);
    let a = Math.max(1, Math.ceil(r.width));
    let s = Math.max(1, Math.ceil(r.height));
    let flashPoint = new FlashPoint(-r.left, -r.top);
    let container = new Container();
    let c = [];
    for (let l of e) {
      let b = flashPoint.subtract(l.regPoint);
      if (t) {
        b.x = a - (b.x + Math.round(l.rect.width));
      }
      let _ = !(t && l.flipH) && (t || l.flipH);
      let sprite = new Sprite(l.texture);
      let p = Math.round(b.x);
      let m = Math.round(b.y);
      if (_) {
        sprite.scale.x = -1;
        sprite.x = p + Math.round(l.rect.width);
      } else {
        sprite.x = p;
      }
      sprite.y = m;
      sprite.tint = l.tint;
      sprite.alpha = l.alpha;
      container.addChild(sprite);
      c.push({
        texture: l.texture,
        x: p,
        y: m,
        width: Math.max(1, Math.round(l.rect.width)),
        height: Math.max(1, Math.round(l.rect.height)),
        flipH: _,
      });
    }
    let f = AvatarImageCache.renderContainerToTexture(container, a, s);
    container.destroy({ children: true });
    return f == null
      ? null
      : (AvatarImageCache.attachCompositeHitMask(f, a, s, c), { texture: f, regPoint: flashPoint });
  }
  createUnionImage(e, t) {
    let r = new FlashRectangle();
    for (let o of e) r = r.union(o.offsetRect);
    let flashPoint = new FlashPoint(-r.left, -r.top);
    let bitmapData = new BitmapData(r.width, r.height, true, 16777215);
    for (let o of e) {
      let bitmap = o.bitmap;
      if (bitmap == null) continue;
      let c = flashPoint.subtract(o.regPoint);
      if (t) {
        c.x = bitmapData.width - (c.x + o.rect.width);
      }
      if (!(t && o.flipH) && (t || o.flipH)) {
        this._matrix.a = -1;
        this._matrix.tx = o.rect.x + o.rect.width + c.x;
        this._matrix.ty = c.y - o.rect.y;
        r.x = c.x;
        r.y = c.y;
        r.width = o.rect.width;
        r.height = o.rect.height;
        bitmapData.draw(bitmap, this._matrix, o.colorTransform, null, r);
      } else {
        if (o.colorTransform != null) {
          this._matrix.a = 1;
          this._matrix.tx = c.x - o.rect.x;
          this._matrix.ty = c.y - o.rect.y;
          r.x = c.x;
          r.y = c.y;
          r.width = o.rect.width;
          r.height = o.rect.height;
          bitmapData.draw(bitmap, this._matrix, o.colorTransform, null, r);
        } else {
          bitmapData.copyPixels(bitmap, o.rect, c, null, null, true);
        }
      }
    }
    return new AvatarImageData(bitmapData, bitmapData.rect, flashPoint, t, null);
  }
  static resolveRegPoint(e, t, r) {
    let a = e.clone();
    if (r) {
      a.x = -a.x + Math.round(t.width);
    }
    return a;
  }
  static resolveOffsetRect(e, t, r) {
    let a = AvatarImageCache.resolveRegPoint(e, t, r);
    return new FlashRectangle(-a.x, -a.y, Math.round(t.width), Math.round(t.height));
  }
  static colorTransformToTint(e) {
    let t = Math.max(0, Math.min(255, Math.round(e.redMultiplier * 255)));
    let r = Math.max(0, Math.min(255, Math.round(e.greenMultiplier * 255)));
    let a = Math.max(0, Math.min(255, Math.round(e.blueMultiplier * 255)));
    return ((t << 16) | (r << 8) | a) >>> 0;
  }
  static multiplyTints(e, t) {
    let r = (e >> 16) & 255;
    let a = (e >> 8) & 255;
    let s = e & 255;
    let o = (t >> 16) & 255;
    let d = (t >> 8) & 255;
    let c = t & 255;
    return ((Math.round((r * o) / 255) << 16) | (Math.round((a * d) / 255) << 8) | Math.round((s * c) / 255)) >>> 0;
  }
  static renderContainerToTexture(container, t, r, a) {
    let applicationRenderer = getApplicationRenderer();
    if (applicationRenderer?.render == null) return null;
    let o = a ?? RenderTexture.create({ width: Math.max(1, Math.round(t)), height: Math.max(1, Math.round(r)) });
    applicationRenderer.render({ container, target: o, clear: true });
    return o;
  }
  static getUntrimmedTexture(e) {
    if (e == null) return null;
    let trim = e.trim;
    if (trim == null || (trim.x === 0 && trim.y === 0 && trim.width === e.orig.width && trim.height === e.orig.height))
      return e;
    let r = this._untrimmedTextureCache.get(e);
    if (r != null) return r;
    let a = Math.max(1, Math.round(e.orig.width));
    let s = Math.max(1, Math.round(e.orig.height));
    let container = new Container();
    let sprite = new Sprite(e);
    sprite.position.set(Math.round(trim.x), Math.round(trim.y));
    container.addChild(sprite);
    let c = this.renderContainerToTexture(container, a, s);
    container.destroy({ children: true });
    if (c == null) return null;
    let source = c.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () => AvatarImageCache.buildTextureHitMask(e);
    }
    this._untrimmedTextureCache.set(e, c);
    e.once("destroy", () => {
      this._untrimmedTextureCache.delete(e);
      c.destroy(true);
    });
    return c;
  }
  static attachCompositeHitMask(e, t, r, a) {
    let source = e.source;
    if (source != null) {
      source.hitMask = void 0;
      source._alphaHitMaskProvider = () => AvatarImageCache.buildCompositeHitMask(t, r, a);
    }
  }
  static buildCompositeHitMask(e, t, r) {
    let a = Math.max(1, e) * Math.max(1, t);
    let uint32Array = new Uint32Array(Math.ceil(a / 32));
    for (let o of r) {
      let d = Math.max(1, Math.round(o.width));
      let c = Math.max(1, Math.round(o.height));
      for (let i = 0; i < c; i++) {
        let l = o.y + i;
        if (!(l < 0 || l >= t))
          for (let j = 0; j < d; j++) {
            let _ = o.x + j;
            if (_ < 0 || _ >= e) continue;
            let u = o.flipH ? d - 1 - j : j;
            if (!AvatarImageCache.isTexturePixelOpaque(o.texture, u, i)) continue;
            let p = _ + l * e;
            let m = p % 32;
            let v = (p / 32) | 0;
            uint32Array[v] |= 1 << m;
          }
      }
    }
    return uint32Array;
  }
  static isTexturePixelOpaque(e, t, r) {
    let source = e.source;
    if (source == null) return false;
    let textureHitMask = AvatarImageCache.getTextureHitMask(e);
    if (textureHitMask == null) return false;
    let o = t + e.frame.x;
    let d = r + e.frame.y;
    if (e.trim != null) {
      o -= e.trim.x;
      d -= e.trim.y;
    }
    let resolution = source.resolution ?? 1;
    let f = Math.max(1, Math.round((source.width ?? e.width) * resolution));
    let l = Math.round(o * resolution);
    let b = Math.round(d * resolution);
    if (l < 0 || b < 0) return false;
    let _ = l + b * f;
    let u = _ % 32;
    let p = (_ / 32) | 0;
    return (textureHitMask[p] & (1 << u)) !== 0;
  }
  static getTextureHitMask(e) {
    let source = e.source;
    return source == null
      ? null
      : (source.hitMask == null &&
          source._alphaHitMaskProvider != null &&
          (source.hitMask = source._alphaHitMaskProvider() ?? void 0),
        source.hitMask ?? null);
  }
  static buildTextureHitMask(e) {
    let t = Math.max(1, Math.round(e.orig.width));
    let r = Math.max(1, Math.round(e.orig.height));
    let a = t * r;
    let uint32Array = new Uint32Array(Math.ceil(a / 32));
    for (let i = 0; i < r; i++)
      for (let j = 0; j < t; j++) {
        if (!AvatarImageCache.isTexturePixelOpaque(e, j, i)) continue;
        let c = j + i * t;
        let f = c % 32;
        let l = (c / 32) | 0;
        uint32Array[l] |= 1 << f;
      }
    return uint32Array;
  }
};
