function installFrameScheduler(i, e, t, r = window) {
  let a = false;
  let s = false;
  let o = false;
  let d;
  let c = t != null;
  let f = __name(() => {
    if (!(a || s || o)) {
      o = true;
      try {
        e();
      } finally {
        o = false;
      }
    }
  }, "runUpdate");
  let l = __name(() => {
    if (!c || !r.document.hidden) {
      f();
    }
  }, "onRenderTick");
  let b = __name(() => {
    if (r.document.hidden) {
      f();
    }
  }, "onBackgroundUpdate");
  let _ = __name(() => {
    if (d != null) {
      r.clearInterval(d);
      d = void 0;
    }
  }, "stopBackgroundTimer");
  let u = __name(() => {
    _();
    if (!a && !s && c && r.document.hidden) {
      d = r.setInterval(b, 1e3);
    }
  }, "onVisibilityChange");
  let p = t?.(b);
  let m = __name(() => {
    if (!a) {
      a = true;
      _();
      i.remove(l);
      p?.();
      r.document.removeEventListener("visibilitychange", u);
      r.removeEventListener("pagehide", v);
      r.removeEventListener("pageshow", w);
    }
  }, "dispose");
  let v = __name((I) => {
    if (!I.persisted) {
      m();
      return;
    }
    s = true;
    _();
  }, "onPageHide");
  let w = __name(() => {
    s = false;
    u();
  }, "onPageShow");
  i.add(l);
  r.document.addEventListener("visibilitychange", u);
  r.addEventListener("pagehide", v);
  r.addEventListener("pageshow", w);
  u();
  return m;
}
__name(installFrameScheduler, "installFrameScheduler");
