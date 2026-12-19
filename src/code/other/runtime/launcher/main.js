async function main() {
  if (false) {
    let p = Reflect.get(globalThis, "__HABBO_CLASSIC_SESSION__");
    productionStartupArguments(p, true);
    installWebsiteBridge(window, Reflect.get(p, "websiteUrl"));
  }
  let i = window.location.href;
  let e = createBrowserHttpRequestResolver({ baseUrl: i, classicProduction: true });
  setHttpRequestUrlResolver(e);
  installBrowserExternalInterfaces();
  let t = installAppLifecycleBridge();
  let r = await loadLauncherConfig();
  // patch 058-extensions
  await ocExtensions.load(r);
  // end patch 058-extensions
  let a = ensureRootElement();
  let s = __name(() => {
    let p = Number.isFinite(window.devicePixelRatio) && window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
    let m = Number.isInteger(p);
    return {
      width: Math.max(1, Math.floor(window.innerWidth)),
      height: Math.max(1, Math.floor(window.innerHeight)),
      resolution: m ? p : 1,
      imageRendering: m ? "pixelated" : "auto",
    };
  }, "readPresentation");
  let o = s();
  let d = await initializeGraphicsApplication(
    {
      width: o.width,
      height: o.height,
      background: "#000000",
      // patch 079-ticket-later
      backgroundAlpha: ocLogin.later(globalThis.__GAME_SESSION__) ? 0 : 1,
      // end patch 079-ticket-later
      antialias: false,
      autoDensity: true,
      resolution: o.resolution,
      roundPixels: true,
    },
    void 0,
    () => {
      t();
      window.location.reload();
    },
  );
  setApplicationRenderer(d.renderer);
  a.appendChild(d.canvas);
  showRendererFallbackNotice();
  d.canvas.style.imageRendering = o.imageRendering;
  d.canvas.tabIndex = 0;
  d.canvas.style.outline = "none";
  installBrowserDesktopHost({
    // patch 059-release-layout
    baseUrl: new URL("./", import.meta.url).toString(),
    versionNumber: __OC_RELEASE__,
    localFiles: __OC_BUNDLES__,
    // end patch 059-release-layout
  });
  let c = new HabboAirLaunchStage(o.width, o.height);
  d.stage.addChild(c.getPixiContainer());
  let f = dispatchFrameEventToBranch(d.canvas, c);
  let l = installMobileTextInputBridge(
    d.canvas,
    c,
    (p, m) => {
      let v = findDeepestDisplayObjectAtPoint(c, p, m);
      return v instanceof TextField && v.canEditSelection() ? v : null;
    },
    f,
  );
  installKeyboardBridge(d.canvas, c, /Mac|iPhone|iPad/u.test(navigator.platform));
  let b = await readStartupArguments();
  let _ = new HabboAir(b);
  c.addChild(_);
  await _.initialize();
  let u = __name(() => {
    let p = s();
    let m = p.width !== o.width || p.height !== o.height;
    if (!(!m && p.resolution === o.resolution && p.imageRendering === o.imageRendering)) {
      d.renderer.resize(p.width, p.height, p.resolution);
      d.canvas.style.imageRendering = p.imageRendering;
      o = p;
      if (m) {
        c.resize(o.width, o.height);
        c.dispatchEvent(new FlashEvent(FlashEvent.RESIZE));
      }
    }
  }, "updateStageSize");
  u();
  window.addEventListener("resize", u);
  c.addEventListener(FlashEvent.FRAME_RATE_CHANGE, () => {
    d.ticker.maxFPS = c.frameRate;
  });
  installFrameScheduler(
    d.ticker,
    () => {
      u();
      syncMouseCursor(d.canvas);
      dispatchFrameEvent(c, FlashEvent.ENTER_FRAME);
      dispatchFrameEvent(c, FlashEvent.EXIT_FRAME);
      if (c._rf6cd3a2baf9a84()) {
        dispatchFrameEvent(c, FlashEvent._r33e248aabec696);
      }
      l.sync();
    },
    null,
  );
}
__name(main, "main");
