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
  constructor(e, t, r, a, s) {
    this._avatarStructure = e;
    this._avatar = t;
    this._assets = r;
    this._scale = a;
    this._largeScaledSmall = s;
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
      for (let o = 0; o < 1e4; o++) AvatarImageCache._numberStrings.push(o.toString());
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
    let t = getTimer();
    for (let r of this._cache.getKeys()) this._cache.getValue(r)?.disposeActions(e, t);
  }
  resetBodyPartCache(e) {
    for (let t of this._cache.getValues()) t?.setAction(e, 0);
  }
  setDirection(e, t) {
    let r = this._avatarStructure?.getBodyPartsUnordered(e) ?? [];
    for (let a of r) this.getBodyPartCache(a)?.setDirection(t);
  }
  setAction(e, t) {
    let r = this._avatarStructure?.getActiveBodyPartIds(e, this._avatar) ?? [];
    for (let a of r) this.getBodyPartCache(a)?.setAction(e, t);
  }
  setGeometryType(e) {
    if (this._geometryType !== e) {
      if (
        (this._geometryType === GeometryType.SITTING && e === GeometryType.VERTICAL) ||
        (this._geometryType === GeometryType.VERTICAL && e === GeometryType.SITTING) ||
        this._geometryType === GeometryType.SNOWSTORMHORIZONTAL ||
        e === GeometryType.SNOWSTORMHORIZONTAL
      ) {
        this._geometryType = e;
        this._canvas = null;
        this._baseAction = this.getDefaultActionFromGeometryType(this._geometryType);
        return;
      }
      this.disposeInactiveActions(0);
      this._geometryType = e;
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
      let C = this._avatarStructure?.getAnimation(
        `${c.definition.state}${AvatarImageCache.DEF_SEPARATOR}${c.actionParameter}`,
      );
      let E = t - c.startFrame;
      if (C != null) {
        let R = C.getLayerData(E, e, c.overridingAction);
        if (R != null) {
          I = s + R.directionOffset;
          if (R.directionOffset < 0) {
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
            b = new FlashPoint(R.dx, R.dy);
          } else {
            b = new FlashPoint(R.dx / 2, R.dy / 2);
          }
          if (!R._frameSourceIsCounter) {
            o = R.animationFrame;
          }
          if (R.action != null) {
            c = R.action;
          }
          if (R.type === AnimationLayerData.TYPE_BODYPART) {
            if (R.action != null) {
              d = R.action;
            }
            s = I;
          } else {
            if (R.type === AnimationLayerData.TYPE_FX) {
              s = I;
            }
          }
          l = new Map();
          for (let k of R.items.getKeys()) {
            let S = R.items.getValue(k);
            if (S != null) {
              l.set(k, S);
            }
          }
        }
        f.push(...C.removeData);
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
      let I =
        this._avatarStructure?.getParts(e, this._avatar?.getFigure(), _, this._geometryType, s, f, this._avatar, l) ??
        null;
      if (I == null) return null;
      p = new AvatarImageDirectionCache(I);
      u.updateDirectionCache(s, p);
    }
    let m = this._avatarStructure?.getFrameBodyPartOffset(_, s, o, e) ?? new FlashPoint();
    let v = b.add(m);
    let w = p.getImageContainer(o);
    if (w == null || r) {
      let I = this._serverRenderData.length;
      w = this.renderBodyPart(s, p.getPartList(), o, c, r);
      if (r)
        for (let C = I; C < this._serverRenderData.length; C++) {
          let E = this._serverRenderData[C];
          E.x += v.x;
          E.y += v.y;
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
      let I = this._avatarStructure?.getAnimation(
        `${c.definition.state}${AvatarImageCache.DEF_SEPARATOR}${c.actionParameter}`,
      );
      let C = t - c.startFrame;
      if (I != null) {
        let E = I.getLayerData(C, e, c.overridingAction);
        if (E != null) {
          w = s + E.directionOffset;
          if (E.directionOffset < 0) {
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
            b = new FlashPoint(E.dx, E.dy);
          } else {
            b = new FlashPoint(E.dx / 2, E.dy / 2);
          }
          if (!E._frameSourceIsCounter) {
            o = E.animationFrame;
          }
          if (E.action != null) {
            c = E.action;
          }
          if (E.type === AnimationLayerData.TYPE_BODYPART) {
            if (E.action != null) {
              d = E.action;
            }
            s = w;
          } else {
            if (E.type === AnimationLayerData.TYPE_FX) {
              s = w;
            }
          }
          l = new Map();
          for (let R of E.items.getKeys()) {
            let k = E.items.getValue(R);
            if (k != null) {
              l.set(R, k);
            }
          }
        }
        f.push(...I.removeData);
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
      let w =
        this._avatarStructure?.getParts(e, this._avatar?.getFigure(), _, this._geometryType, s, f, this._avatar, l) ??
        null;
      if (w == null) return null;
      p = new AvatarImageDirectionCache(w);
      u.updateDirectionCache(s, p);
    }
    let m = p.getNativeImageContainer(o);
    if (m == null || r) {
      m = this.renderBodyPartNative(s, p.getPartList(), o, c, r);
      if (m != null && !r && m.isCacheable) p.updateNativeImageContainer(m, o);
      else if (m == null) return null;
    }
    let v = this._avatarStructure?.getFrameBodyPartOffset(_, s, o, e) ?? new FlashPoint();
    m.offset = b.add(v);
    return m;
  }
  getServerRenderData() {
    let e = this._serverRenderData;
    this._serverRenderData = [];
    return e;
  }
  getBodyPartCache(e) {
    let t = this._cache.getValue(e) ?? null;
    if (t == null) {
      t = new AvatarImageBodyPartCache();
      this._cache.add(e, t);
    }
    return t;
  }
  renderBodyPart(e, t, r, a, s = false) {
    if (t.length === 0 || !this.ensureCanvas()) return null;
    let o = AvatarDirectionAngle.DIRECTION_IS_FLIPPED[e] ?? false;
    let d = a.definition?.assetPartDefinition ?? "";
    let c = true;
    let f = null;
    for (let m = t.length - 1; m >= 0; m--) {
      let v = t[m];
      if (
        v == null ||
        (e === 7 && (v.partType === AvatarImageCache.PART_FACE || v.partType === AvatarImageCache.PART_EYES)) ||
        (v.partType === AvatarImageCache.PART_RIGHT_ITEM && (v.partId == null || v.partId === ""))
      )
        continue;
      let w = v.partType;
      let I = v.partId ?? "";
      let C = v.getFrameDefinition(r);
      let E = 0;
      if (C != null) {
        E = C.number;
        if (C.assetPartDefinition != null && C.assetPartDefinition.length > 0) {
          d = C.assetPartDefinition;
        }
      } else {
        E = v.getFrameIndex(r);
      }
      let R = e;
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
            R = 2;
          } else {
            if (e === 5) {
              R = 1;
            } else {
              if (e === 6) {
                R = 0;
              }
            }
          }
          if (v.flippedPartType !== w) {
            w = v.flippedPartType;
          }
        }
      }
      let S = this.tryResolveAsset(d, w, I, R, E);
      let G = this._cachedPartName;
      if (S == null) continue;
      let z = S.content;
      if (z == null) {
        c = false;
        continue;
      }
      let Y = false;
      if (v.isColorable && v.color != null) {
        let te = v.color.colorTransform;
        if (te == null) continue;
        this._colorTransform.redMultiplier = te.redMultiplier;
        this._colorTransform.greenMultiplier = te.greenMultiplier;
        this._colorTransform.blueMultiplier = te.blueMultiplier;
        this._colorTransform.alphaMultiplier = te.alphaMultiplier;
        this._colorTransform.redOffset = te.redOffset;
        this._colorTransform.greenOffset = te.greenOffset;
        this._colorTransform.blueOffset = te.blueOffset;
        this._colorTransform.alphaOffset = te.alphaOffset;
        Y = true;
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
        Y = true;
      }
      let X = S.offset.clone();
      if (k) {
        X.x += this._scale === AvatarScaleType.LARGE ? 65 : 31;
      }
      let ee = null;
      if (Y) {
        ee = new ColorTransform();
        ee.concat(this._colorTransform);
      }
      if (s) {
        let te = new RoomObjectSpriteData();
        te.name = this._assets?.getAssetName(G) ?? G;
        te.x = -X.x - 33;
        te.y = -X.y;
        te.z = this._serverRenderData.length * -1e-4;
        te.width = S.rectangle.width;
        te.height = S.rectangle.height;
        te.flipH = k;
        if (d === "lay") {
          te.x += 53;
        }
        if (o) {
          te.flipH = !te.flipH;
          if (te.flipH) {
            te.x = -te.x - z.width;
          } else {
            te.x += 65;
          }
        }
        if (v.isColorable && ee != null) {
          te.color = `0x${AvatarImageCache.convertColorToHex(ee.redMultiplier)}${AvatarImageCache.convertColorToHex(ee.greenMultiplier)}${AvatarImageCache.convertColorToHex(ee.blueMultiplier)}`;
        }
        this._serverRenderData.push(te);
      }
      if (v.partType === AvatarImageCache.PART_FACE) {
        f = X.clone();
      }
      this._unionImages.push(new AvatarImageData(z, S.rectangle, X, k, ee));
    }
    if (this._unionImages.length === 0) return null;
    let l = this.createUnionImage(this._unionImages, o);
    if (!this.ensureCanvas()) return null;
    let b = this._scale === AvatarScaleType.LARGE ? this._canvas.height - 16 : this._canvas.height - 8;
    let _ = l.regPoint;
    if (this._largeScaledSmall) {
      _ = new FlashPoint(_.x / 2, _.y / 2);
    }
    let u = new FlashPoint(-_.x, b - _.y);
    for (o && d !== "lay" && (u.x += this._scale === AvatarScaleType.LARGE ? 67 : 31); this._unionImages.length > 0;)
      this._unionImages.pop()?.dispose();
    let p = l.bitmap;
    return p == null
      ? (l.dispose(), null)
      : (this._largeScaledSmall && (p = BitmapHelper.resampleBitmapData(p, 0.5)),
        new AvatarImageBodyPartContainer(p, u, c, f));
  }
  renderBodyPartNative(e, t, r, a, s = false) {
    if (t.length === 0 || !this.ensureCanvas()) return null;
    let o = AvatarDirectionAngle.DIRECTION_IS_FLIPPED[e] ?? false;
    let d = a.definition?.assetPartDefinition ?? "";
    let c = true;
    let f = null;
    let l = [];
    for (let m = t.length - 1; m >= 0; m--) {
      let v = t[m];
      if (
        v == null ||
        (e === 7 && (v.partType === AvatarImageCache.PART_FACE || v.partType === AvatarImageCache.PART_EYES)) ||
        (v.partType === AvatarImageCache.PART_RIGHT_ITEM && (v.partId == null || v.partId === ""))
      )
        continue;
      let w = v.partType;
      let I = v.partId ?? "";
      let C = v.getFrameDefinition(r);
      let E = 0;
      if (C != null) {
        E = C.number;
        if (C.assetPartDefinition != null && C.assetPartDefinition.length > 0) {
          d = C.assetPartDefinition;
        }
      } else {
        E = v.getFrameIndex(r);
      }
      let R = e;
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
            R = 2;
          } else {
            if (e === 5) {
              R = 1;
            } else {
              if (e === 6) {
                R = 0;
              }
            }
          }
          if (v.flippedPartType !== w) {
            w = v.flippedPartType;
          }
        }
      }
      let S = this.tryResolveAsset(d, w, I, R, E);
      let G = this._cachedPartName;
      if (S == null) continue;
      let z = AvatarImageCache.getUntrimmedTexture(S.nativeTexture);
      if (z == null) {
        c = false;
        continue;
      }
      let Y = new FlashRectangle(0, 0, Math.max(1, Math.round(z.width)), Math.max(1, Math.round(z.height)));
      let X = 1;
      let ee = 16777215;
      if (v.isColorable && v.color?.colorTransform != null) {
        X *= v.color.colorTransform.alphaMultiplier;
        ee = AvatarImageCache.multiplyTints(ee, AvatarImageCache.colorTransformToTint(v.color.colorTransform));
      }
      if (v.isBlendable) {
        X *= v.blendTransform.alphaMultiplier;
        ee = AvatarImageCache.multiplyTints(ee, AvatarImageCache.colorTransformToTint(v.blendTransform));
      }
      let te = S.offset.clone();
      if (k) {
        te.x += this._scale === AvatarScaleType.LARGE ? 65 : 31;
      }
      if (s) {
        let oe = new RoomObjectSpriteData();
        oe.name = this._assets?.getAssetName(G) ?? G;
        oe.x = -te.x - 33;
        oe.y = -te.y;
        oe.z = this._serverRenderData.length * -1e-4;
        oe.width = S.rectangle.width;
        oe.height = S.rectangle.height;
        oe.flipH = k;
        if (d === "lay") {
          oe.x += 53;
        }
        if (o) {
          oe.flipH = !oe.flipH;
          if (oe.flipH) {
            oe.x = -oe.x - Math.round(Y.width);
          } else {
            oe.x += 65;
          }
        }
        if (ee !== 16777215) {
          oe.color = `0x${ee.toString(16).padStart(6, "0")}`;
        }
        this._serverRenderData.push(oe);
      }
      if (v.partType === AvatarImageCache.PART_FACE) {
        f = te.clone();
      }
      l.push({
        texture: z,
        rect: Y,
        regPoint: AvatarImageCache.resolveRegPoint(te, Y, k),
        flipH: k,
        tint: ee,
        alpha: X,
        offsetRect: AvatarImageCache.resolveOffsetRect(te, Y, k),
      });
    }
    if (l.length === 0) return null;
    let b = this.renderPartsToTexture(l, o);
    if (b == null || !this.ensureCanvas()) return null;
    let _ = this._scale === AvatarScaleType.LARGE ? this._canvas.height - 16 : this._canvas.height - 8;
    let u = b.regPoint;
    let p = new FlashPoint(-u.x, _ - u.y);
    if (o && d !== "lay") {
      p.x += this._scale === AvatarScaleType.LARGE ? 67 : 31;
    }
    return new AvatarImageBodyPartContainer(null, p, c, f, b.texture, true);
  }
  ensureCanvas() {
    return !(
      this._canvas == null &&
      ((this._canvas = this._avatarStructure?.getCanvas(this._scale, this._geometryType) ?? null), this._canvas == null)
    );
  }
  tryResolveAsset(e, t, r, a, s) {
    let o = this._largeScaledSmall ? AvatarScaleType.LARGE : this._scale;
    let d = AvatarImageCache._partNameArray;
    d[0] = o;
    d[2] = e;
    d[4] = t;
    d[6] = r;
    d[8] = AvatarImageCache._numberStrings[a] ?? a.toString();
    d[10] = AvatarImageCache._numberStrings[s] ?? s.toString();
    return this.tryGetAssetWithArray(d)
      ? this._cachedPartAsset
      : ((d[10] = AvatarImageCache._numberStrings[0]),
        this.tryGetAssetWithArray(d)
          ? this._cachedPartAsset
          : ((d[2] = this._baseAction),
            (d[10] = AvatarImageCache._numberStrings[s] ?? s.toString()),
            this.tryGetAssetWithArray(d)
              ? this._cachedPartAsset
              : ((d[10] = AvatarImageCache._numberStrings[0]),
                this.tryGetAssetWithArray(d) ? this._cachedPartAsset : null)));
  }
  tryGetAssetWithArray(e) {
    let t = AvatarImageCache._partNameBuffer;
    t.length = 0;
    t.appendStringArray(e);
    this._cachedPartName = t.toString();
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
    let o = new FlashPoint(-r.left, -r.top);
    let d = new Container();
    let c = [];
    for (let l of e) {
      let b = o.subtract(l.regPoint);
      if (t) {
        b.x = a - (b.x + Math.round(l.rect.width));
      }
      let _ = !(t && l.flipH) && (t || l.flipH);
      let u = new Sprite(l.texture);
      let p = Math.round(b.x);
      let m = Math.round(b.y);
      if (_) {
        u.scale.x = -1;
        u.x = p + Math.round(l.rect.width);
      } else {
        u.x = p;
      }
      u.y = m;
      u.tint = l.tint;
      u.alpha = l.alpha;
      d.addChild(u);
      c.push({
        texture: l.texture,
        x: p,
        y: m,
        width: Math.max(1, Math.round(l.rect.width)),
        height: Math.max(1, Math.round(l.rect.height)),
        flipH: _,
      });
    }
    let f = AvatarImageCache.renderContainerToTexture(d, a, s);
    d.destroy({ children: true });
    return f == null ? null : (AvatarImageCache.attachCompositeHitMask(f, a, s, c), { texture: f, regPoint: o });
  }
  createUnionImage(e, t) {
    let r = new FlashRectangle();
    for (let o of e) r = r.union(o.offsetRect);
    let a = new FlashPoint(-r.left, -r.top);
    let s = new BitmapData(r.width, r.height, true, 16777215);
    for (let o of e) {
      let d = o.bitmap;
      if (d == null) continue;
      let c = a.subtract(o.regPoint);
      if (t) {
        c.x = s.width - (c.x + o.rect.width);
      }
      if (!(t && o.flipH) && (t || o.flipH)) {
        this._matrix.a = -1;
        this._matrix.tx = o.rect.x + o.rect.width + c.x;
        this._matrix.ty = c.y - o.rect.y;
        r.x = c.x;
        r.y = c.y;
        r.width = o.rect.width;
        r.height = o.rect.height;
        s.draw(d, this._matrix, o.colorTransform, null, r);
      } else {
        if (o.colorTransform != null) {
          this._matrix.a = 1;
          this._matrix.tx = c.x - o.rect.x;
          this._matrix.ty = c.y - o.rect.y;
          r.x = c.x;
          r.y = c.y;
          r.width = o.rect.width;
          r.height = o.rect.height;
          s.draw(d, this._matrix, o.colorTransform, null, r);
        } else {
          s.copyPixels(d, o.rect, c, null, null, true);
        }
      }
    }
    return new AvatarImageData(s, s.rect, a, t, null);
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
  static renderContainerToTexture(e, t, r, a) {
    let s = getApplicationRenderer();
    if (s?.render == null) return null;
    let o = a ?? RenderTexture.create({ width: Math.max(1, Math.round(t)), height: Math.max(1, Math.round(r)) });
    s.render({ container: e, target: o, clear: true });
    return o;
  }
  static getUntrimmedTexture(e) {
    if (e == null) return null;
    let t = e.trim;
    if (t == null || (t.x === 0 && t.y === 0 && t.width === e.orig.width && t.height === e.orig.height)) return e;
    let r = this._untrimmedTextureCache.get(e);
    if (r != null) return r;
    let a = Math.max(1, Math.round(e.orig.width));
    let s = Math.max(1, Math.round(e.orig.height));
    let o = new Container();
    let d = new Sprite(e);
    d.position.set(Math.round(t.x), Math.round(t.y));
    o.addChild(d);
    let c = this.renderContainerToTexture(o, a, s);
    o.destroy({ children: true });
    if (c == null) return null;
    let f = c.source;
    if (f != null) {
      f.hitMask = void 0;
      f._alphaHitMaskProvider = () => AvatarImageCache.buildTextureHitMask(e);
    }
    this._untrimmedTextureCache.set(e, c);
    e.once("destroy", () => {
      this._untrimmedTextureCache.delete(e);
      c.destroy(true);
    });
    return c;
  }
  static attachCompositeHitMask(e, t, r, a) {
    let s = e.source;
    if (s != null) {
      s.hitMask = void 0;
      s._alphaHitMaskProvider = () => AvatarImageCache.buildCompositeHitMask(t, r, a);
    }
  }
  static buildCompositeHitMask(e, t, r) {
    let a = Math.max(1, e) * Math.max(1, t);
    let s = new Uint32Array(Math.ceil(a / 32));
    for (let o of r) {
      let d = Math.max(1, Math.round(o.width));
      let c = Math.max(1, Math.round(o.height));
      for (let f = 0; f < c; f++) {
        let l = o.y + f;
        if (!(l < 0 || l >= t))
          for (let b = 0; b < d; b++) {
            let _ = o.x + b;
            if (_ < 0 || _ >= e) continue;
            let u = o.flipH ? d - 1 - b : b;
            if (!AvatarImageCache.isTexturePixelOpaque(o.texture, u, f)) continue;
            let p = _ + l * e;
            let m = p % 32;
            let v = (p / 32) | 0;
            s[v] |= 1 << m;
          }
      }
    }
    return s;
  }
  static isTexturePixelOpaque(e, t, r) {
    let a = e.source;
    if (a == null) return false;
    let s = AvatarImageCache.getTextureHitMask(e);
    if (s == null) return false;
    let o = t + e.frame.x;
    let d = r + e.frame.y;
    if (e.trim != null) {
      o -= e.trim.x;
      d -= e.trim.y;
    }
    let c = a.resolution ?? 1;
    let f = Math.max(1, Math.round((a.width ?? e.width) * c));
    let l = Math.round(o * c);
    let b = Math.round(d * c);
    if (l < 0 || b < 0) return false;
    let _ = l + b * f;
    let u = _ % 32;
    let p = (_ / 32) | 0;
    return (s[p] & (1 << u)) !== 0;
  }
  static getTextureHitMask(e) {
    let t = e.source;
    return t == null
      ? null
      : (t.hitMask == null && t._alphaHitMaskProvider != null && (t.hitMask = t._alphaHitMaskProvider() ?? void 0),
        t.hitMask ?? null);
  }
  static buildTextureHitMask(e) {
    let t = Math.max(1, Math.round(e.orig.width));
    let r = Math.max(1, Math.round(e.orig.height));
    let a = t * r;
    let s = new Uint32Array(Math.ceil(a / 32));
    for (let o = 0; o < r; o++)
      for (let d = 0; d < t; d++) {
        if (!AvatarImageCache.isTexturePixelOpaque(e, d, o)) continue;
        let c = d + o * t;
        let f = c % 32;
        let l = (c / 32) | 0;
        s[l] |= 1 << f;
      }
    return s;
  }
};
