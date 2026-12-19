var CinematicSpeechController = class CinematicSpeechController {
  constructor(e, t, r, a) {
    this._desktop = e;
    this._category = a.getInt(0);
    this._objectId = a.getInt(1);
    this._r0f93318da18fb3 = "cinematic.speech." + e.roomSession.roomId + "." + this._category + "." + this._objectId;
    this._view = CinematicSpeechView.obtain(t, r, e.windowManager);
    this._operation = a;
    this.begin(a);
  }
  static {
    __name(this, "CinematicSpeechController");
  }
  static _rb0aab4df952a86 = 160;
  static _rdce985e0d7ac0a = 30;
  static _ree712fe1953312 = 3e3;
  static _r3bc30efcbc06ba = 1.5;
  _view;
  _objectId;
  _category;
  _operation;
  _purchasePending = null;
  _animationTimeMs = 0;
  _rdf0453decf6eb1 = 0;
  _r0e7b04ec51806e = false;
  _complete = false;
  _rc31a25a62faff1 = null;
  _rf73e2707490621 = null;
  _r2caa87e4120084 = [];
  _r1ca7ebab28fc63 = NaN;
  _flipped = false;
  _r0f93318da18fb3;
  _r4a5f7b374dc046 = false;
  _rfeae510e62e3f9 = false;
  _disposed = false;
  matches(e, t) {
    return this._category === e && this._objectId === t;
  }
  get complete() {
    return this._complete;
  }
  replace(e) {
    this._purchasePending = e;
    this._r0e7b04ec51806e = true;
    this._view._r7482004aecf242 = false;
  }
  cancel() {
    this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.CANCEL);
    if (this._purchasePending != null) {
      this._desktop.connection?.send(
        new WiredCinematicSpeechResultMessageComposer(
          this._desktop.roomSession.roomId,
          this._purchasePending.getInt(5),
          WiredCinematicSpeechResultMessageComposer.CANCEL,
        ),
      );
    }
    this.close();
  }
  close() {
    this._purchasePending = null;
    this._r0e7b04ec51806e = true;
    this._view._r7482004aecf242 = false;
  }
  next = __name(() => {
    if (!this._r0e7b04ec51806e && this._rfeae510e62e3f9) {
      this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer._r0182c9d98b0586);
      this.close();
    }
  }, "next");
  _r95bd88f7373c8c(e) {
    if (!this._r4a5f7b374dc046) {
      this._r4a5f7b374dc046 = true;
      this._desktop.connection?.send(
        new WiredCinematicSpeechResultMessageComposer(this._desktop.roomSession.roomId, this._operation.getInt(5), e),
      );
    }
  }
  begin(e) {
    this._operation = e;
    this._purchasePending = null;
    this._animationTimeMs = this._rdf0453decf6eb1 = 0;
    this._r0e7b04ec51806e = this._complete = this._r4a5f7b374dc046 = this._rfeae510e62e3f9 = false;
    this._view.setText(e.text ?? "");
    this._view._rc31fecd32dee06(e.getInt(4) >= 0, this.next);
    this._view._r2cc8b39753f764 = e.getBoolean(6);
    let t = this._desktop.roomSession;
    if (this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) {
      let r = t.userDataManager.getUserDataByIndex(this._objectId);
      if (r != null) {
        this._view._r0bc6dd91242ca9(r);
        return;
      }
    } else {
      let r = this._desktop.roomEngine;
      let a = r.getRoomObject(t.roomId, this._objectId, this._category);
      if (a != null) {
        let s = a.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
        let o =
          this._category === RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
            ? this._desktop.sessionDataManager?.getFloorItemData(s)
            : this._desktop.sessionDataManager?.getWallItemData(s);
        this._view._rb698bfd61f085b(o?.localizedName ?? a.getType(), r, t.roomId, this._objectId, this._category);
        return;
      }
    }
    this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.CANCEL);
    this._complete = true;
  }
  update(e, t, r) {
    if (this._complete) return;
    if (this._r0e7b04ec51806e) {
      this._rdf0453decf6eb1 = Math.max(0, this._rdf0453decf6eb1 - e / CinematicSpeechController._rb0aab4df952a86);
      if (this._rdf0453decf6eb1 === 0) {
        if (this._purchasePending == null) {
          this._complete = true;
          return;
        }
        this.begin(this._purchasePending);
        if (this._complete) return;
      }
    } else {
      this._rdf0453decf6eb1 = Math.min(1, this._rdf0453decf6eb1 + e / CinematicSpeechController._rb0aab4df952a86);
      this._animationTimeMs += e;
    }
    this._view.measure(t);
    let a = this._view.text;
    let s = this._operation.getBoolean(3);
    let o = s ? a.length * CinematicSpeechController._rdce985e0d7ac0a : 0;
    let d = this._operation.getInt(2);
    let c = CinematicSpeechController._rb0aab4df952a86 + o;
    if (!this._r0e7b04ec51806e && d > 0 && this._animationTimeMs >= c + d) {
      this._r95bd88f7373c8c(WiredCinematicSpeechResultMessageComposer.TIMEOUT);
      this.close();
    }
    let f = this._operation.getInt(4);
    this._rfeae510e62e3f9 = !this._r0e7b04ec51806e && f >= 0 && this._animationTimeMs >= c + f;
    this._view._r7482004aecf242 = this._rfeae510e62e3f9;
    let l = s
      ? Math.min(
          a.length,
          Math.trunc(
            Math.max(0, this._animationTimeMs - CinematicSpeechController._rb0aab4df952a86) /
              CinematicSpeechController._rdce985e0d7ac0a,
          ),
        )
      : a.length;
    if (l > 0 && l < a.length && a.charCodeAt(l - 1) >= 55296 && a.charCodeAt(l - 1) <= 56319) {
      l--;
    }
    this._view.reveal(l);
    let b = this._desktop.roomSession.roomId;
    let _ = this._desktop.getFirstCanvasId();
    let u = this._desktop.roomEngine;
    let p = u.getRoomObjectScreenLocation(b, this._objectId, this._category, _);
    let m = u.getRoomCanvasIsFlipped(b, _);
    let v = u.getRoomCanvasScale(b, _);
    let w = this._rf68b254523dbb9(p, m ? -v : v);
    if ((!w || !p) && this._r0e7b04ec51806e && this._rc31a25a62faff1 != null && this._rf73e2707490621 != null) {
      this._view.render(this._rc31a25a62faff1, this._rf73e2707490621, this._rdf0453decf6eb1);
      this._rdf9301320c65f0();
      r.push(this._rc31a25a62faff1);
      return;
    }
    let I = u.getRoomCanvasGeometry(b, _);
    if (!w || !p || w.isEmpty() || !t.intersects(w) || !I) {
      this._view.hide();
      u.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
      return;
    }
    let C = v * I.scale;
    let W = this._r5950b55a25951b((w.top - p.y) / C, m, e);
    let T = new FlashPoint(p.x, Math.max(t.top, p.y + W * C));
    let k = this.place(T, w, t, r);
    this._rc31a25a62faff1 = k;
    this._rf73e2707490621 = T;
    this._view.render(k, T, this._rdf0453decf6eb1);
    this._rdf9301320c65f0();
    r.push(k);
  }
  _rdf9301320c65f0() {
    if (this._rdf0453decf6eb1 > 0) {
      this._desktop.roomEngine?.setMouseEventsDisabledRect(this._r0f93318da18fb3, this._view.bounds);
    } else {
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
    }
  }
  _r5950b55a25951b(e, t, r) {
    if (t !== this._flipped) {
      this._r2caa87e4120084.length = 0;
      this._r1ca7ebab28fc63 = NaN;
      this._flipped = t;
    }
    let a = getTimer();
    for (
      ;
      this._r2caa87e4120084.length && a - this._r2caa87e4120084[0].x >= CinematicSpeechController._ree712fe1953312;
    )
      this._r2caa87e4120084.shift();
    for (; this._r2caa87e4120084.length && this._r2caa87e4120084[this._r2caa87e4120084.length - 1].y >= e;)
      this._r2caa87e4120084.pop();
    this._r2caa87e4120084.push(new FlashPoint(a, e));
    let s = this._r2caa87e4120084[0].y;
    let o = (CinematicSpeechController._r3bc30efcbc06ba * Math.min(r, 50)) / 1e3;
    this._r1ca7ebab28fc63 = Number.isNaN(this._r1ca7ebab28fc63) ? s : Math.min(s, this._r1ca7ebab28fc63 + o);
    return this._r1ca7ebab28fc63;
  }
  _rf68b254523dbb9(e, t) {
    if (!e) return null;
    let r = this._desktop.roomEngine
      ?.getRoomObject(this._desktop.roomSession.roomId, this._objectId, this._category)
      ?.getVisualization();
    let a = r instanceof AvatarVisualization ? r._r0de73ce13c98cb : r?.boundingRectangle;
    return a
      ? new FlashRectangle(
          e.x + (t < 0 ? a.right : a.left) * t,
          e.y + (t < 0 ? a.bottom : a.top) * t,
          a.width * Math.abs(t),
          a.height * Math.abs(t),
        )
      : null;
  }
  place(e, t, r, a) {
    let { width: s, height: o } = this._view;
    let d = [
      new FlashRectangle(e.x - s / 2, e.y - o - 10, s, o),
      new FlashRectangle(e.x - s / 2, t.bottom + 10, s, o),
      new FlashRectangle(t.left - s - 10, e.y - o - 10, s, o),
      new FlashRectangle(t.right + 10, e.y - o - 10, s, o),
    ];
    let c = d[0];
    let f = 1 / 0;
    for (let l of d) {
      l.x = Math.max(r.left, Math.min(r.right - s, l.x));
      l.y = Math.max(r.top, Math.min(r.bottom - o, l.y));
      let b = l.intersection(t);
      let _ = b.width * b.height;
      for (let u of a) {
        b = l.intersection(u);
        _ += b.width * b.height;
      }
      if (_ < f) {
        c = l;
        f = _;
      }
      if (_ === 0) break;
    }
    return c;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._desktop.roomEngine?.removeMouseEventsDisabledRect(this._r0f93318da18fb3);
      this._view.recycle();
      this._purchasePending = null;
      this._r2caa87e4120084.length = 0;
      this._rc31a25a62faff1 = this._rf73e2707490621 = null;
    }
  }
};
