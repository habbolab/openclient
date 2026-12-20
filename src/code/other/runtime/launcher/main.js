async function main() {
  if (false) {
    let p = Reflect.get(globalThis, "__HABBO_CLASSIC_SESSION__");
    productionStartupArguments(p, true);
    installWebsiteBridge(window, Reflect.get(p, "websiteUrl"));
  }
  let href = window.location.href;
  let browserHttpRequestResolver = createBrowserHttpRequestResolver({ baseUrl: href, classicProduction: true });
  setHttpRequestUrlResolver(browserHttpRequestResolver);
  installBrowserExternalInterfaces();
  let t = installAppLifecycleBridge();
  let launcherConfig = await loadLauncherConfig();
  // patch 058-extensions
  await ocExtensions.load(launcherConfig);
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
  let habboAirLaunchStage = new HabboAirLaunchStage(o.width, o.height);
  d.stage.addChild(habboAirLaunchStage.getPixiContainer());
  let f = dispatchFrameEventToBranch(d.canvas, habboAirLaunchStage);
  let l = installMobileTextInputBridge(
    d.canvas,
    habboAirLaunchStage,
    (p, m) => {
      let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(habboAirLaunchStage, p, m);
      return deepestDisplayObjectAtPoint instanceof TextField && deepestDisplayObjectAtPoint.canEditSelection()
        ? deepestDisplayObjectAtPoint
        : null;
    },
    f,
  );
  installKeyboardBridge(d.canvas, habboAirLaunchStage, /Mac|iPhone|iPad/u.test(navigator.platform));
  let b = await readStartupArguments();
  let habboAir = new HabboAir(b);
  habboAirLaunchStage.addChild(habboAir);
  await habboAir.initialize();
  let u = __name(() => {
    let p = s();
    let m = p.width !== o.width || p.height !== o.height;
    if (!(!m && p.resolution === o.resolution && p.imageRendering === o.imageRendering)) {
      d.renderer.resize(p.width, p.height, p.resolution);
      d.canvas.style.imageRendering = p.imageRendering;
      o = p;
      if (m) {
        habboAirLaunchStage.resize(o.width, o.height);
        habboAirLaunchStage.dispatchEvent(new FlashEvent(FlashEvent.RESIZE));
      }
    }
  }, "updateStageSize");
  u();
  window.addEventListener("resize", u);
  habboAirLaunchStage.addEventListener(FlashEvent.FRAME_RATE_CHANGE, () => {
    d.ticker.maxFPS = habboAirLaunchStage.frameRate;
  });
  installFrameScheduler(
    d.ticker,
    () => {
      u();
      syncMouseCursor(d.canvas);
      dispatchFrameEvent(habboAirLaunchStage, FlashEvent.ENTER_FRAME);
      dispatchFrameEvent(habboAirLaunchStage, FlashEvent.EXIT_FRAME);
      if (habboAirLaunchStage._rf6cd3a2baf9a84()) {
        dispatchFrameEvent(habboAirLaunchStage, FlashEvent._r33e248aabec696);
      }
      l.sync();
    },
    null,
  );
}
__name(main, "main");
