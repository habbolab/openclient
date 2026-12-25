async function main() {
  if (false) {
    let session = Reflect.get(globalThis, "__HABBO_CLASSIC_SESSION__");
    productionStartupArguments(session, true);
    installWebsiteBridge(window, Reflect.get(session, "websiteUrl"));
  }
  let href = window.location.href;
  let browserHttpRequestResolver = createBrowserHttpRequestResolver({ baseUrl: href, classicProduction: true });
  setHttpRequestUrlResolver(browserHttpRequestResolver);
  installBrowserExternalInterfaces();
  let disposeLifecycleBridge = installAppLifecycleBridge();
  let launcherConfig = await loadLauncherConfig();
  // patch 058-extensions
  await ocExtensions.load(launcherConfig);
  // end patch 058-extensions
  let rootElement = ensureRootElement();
  let readPresentation = __name(() => {
    let pixelRatio =
      Number.isFinite(window.devicePixelRatio) && window.devicePixelRatio > 0 ? window.devicePixelRatio : 1;
    let isIntegerRatio = Number.isInteger(pixelRatio);
    return {
      width: Math.max(1, Math.floor(window.innerWidth)),
      height: Math.max(1, Math.floor(window.innerHeight)),
      resolution: isIntegerRatio ? pixelRatio : 1,
      imageRendering: isIntegerRatio ? "pixelated" : "auto",
    };
  }, "readPresentation");
  let presentation = readPresentation();
  let graphicsApplication = await initializeGraphicsApplication(
    {
      width: presentation.width,
      height: presentation.height,
      background: "#000000",
      // patch 079-ticket-later
      backgroundAlpha: ocLogin.later(globalThis.__GAME_SESSION__) ? 0 : 1,
      // end patch 079-ticket-later
      antialias: false,
      autoDensity: true,
      resolution: presentation.resolution,
      roundPixels: true,
    },
    void 0,
    () => {
      disposeLifecycleBridge();
      window.location.reload();
    },
  );
  setApplicationRenderer(graphicsApplication.renderer);
  rootElement.appendChild(graphicsApplication.canvas);
  showRendererFallbackNotice();
  graphicsApplication.canvas.style.imageRendering = presentation.imageRendering;
  graphicsApplication.canvas.tabIndex = 0;
  graphicsApplication.canvas.style.outline = "none";
  installBrowserDesktopHost({
    // patch 059-release-layout
    baseUrl: new URL("./", import.meta.url).toString(),
    versionNumber: __OC_RELEASE__,
    localFiles: __OC_BUNDLES__,
    // end patch 059-release-layout
  });
  let habboAirLaunchStage = new HabboAirLaunchStage(presentation.width, presentation.height);
  graphicsApplication.stage.addChild(habboAirLaunchStage.getPixiContainer());
  let isPinchActive = dispatchFrameEventToBranch(graphicsApplication.canvas, habboAirLaunchStage);
  let mobileTextInputBridge = installMobileTextInputBridge(
    graphicsApplication.canvas,
    habboAirLaunchStage,
    (stageX, stageY) => {
      let deepestDisplayObjectAtPoint = findDeepestDisplayObjectAtPoint(habboAirLaunchStage, stageX, stageY);
      return deepestDisplayObjectAtPoint instanceof TextField && deepestDisplayObjectAtPoint.canEditSelection()
        ? deepestDisplayObjectAtPoint
        : null;
    },
    isPinchActive,
  );
  installKeyboardBridge(graphicsApplication.canvas, habboAirLaunchStage, /Mac|iPhone|iPad/u.test(navigator.platform));
  let startupArguments = await readStartupArguments();
  let habboAir = new HabboAir(startupArguments);
  let isSwitching = false;
  let switchAvatar = __name((event) => {
    if (!(!(event instanceof AvatarSessionSwitchEvent) || event.ticket === "" || isSwitching)) {
      isSwitching = true;
      queueMicrotask(() => {
        startAvatarSession(event)
          .catch(() => {
            habboAir.dispose();
            if (habboAir.parent === habboAirLaunchStage) {
              habboAirLaunchStage.removeChild(habboAir);
            }
            renderFatalError("The selected avatar could not sign in. Reopen Classic from the launcher to try again.");
          })
          .finally(() => {
            isSwitching = false;
          });
      });
    }
  }, "switchAvatar");
  let startAvatarSession = __name(async (switchEvent) => {
    let switchArguments = avatarSwitchArguments(startupArguments, switchEvent.ticket);
    habboAir.removeEventListener(AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH, switchAvatar);
    habboAir.dispose();
    habboAirLaunchStage.removeChild(habboAir);
    habboAir = new HabboAir(switchArguments);
    habboAir.addEventListener(AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH, switchAvatar);
    habboAirLaunchStage.addChild(habboAir);
    await habboAir.initialize();
  }, "startAvatarSession");
  habboAir.addEventListener(AvatarSessionSwitchEvent.AVATAR_SESSION_SWITCH, switchAvatar);
  habboAirLaunchStage.addChild(habboAir);
  await habboAir.initialize();
  let updateStageSize = __name(() => {
    let nextPresentation = readPresentation();
    let sizeChanged = nextPresentation.width !== presentation.width || nextPresentation.height !== presentation.height;
    if (!(
      !sizeChanged &&
      nextPresentation.resolution === presentation.resolution &&
      nextPresentation.imageRendering === presentation.imageRendering
    )) {
      graphicsApplication.renderer.resize(nextPresentation.width, nextPresentation.height, nextPresentation.resolution);
      graphicsApplication.canvas.style.imageRendering = nextPresentation.imageRendering;
      presentation = nextPresentation;
      if (sizeChanged) {
        habboAirLaunchStage.resize(presentation.width, presentation.height);
        habboAirLaunchStage.dispatchEvent(new FlashEvent(FlashEvent.RESIZE));
      }
    }
  }, "updateStageSize");
  updateStageSize();
  window.addEventListener("resize", updateStageSize);
  habboAirLaunchStage.addEventListener(FlashEvent.FRAME_RATE_CHANGE, () => {
    graphicsApplication.ticker.maxFPS = habboAirLaunchStage.frameRate;
  });
  installFrameScheduler(
    graphicsApplication.ticker,
    () => {
      updateStageSize();
      syncMouseCursor(graphicsApplication.canvas);
      dispatchFrameEvent(habboAirLaunchStage, FlashEvent.ENTER_FRAME);
      dispatchFrameEvent(habboAirLaunchStage, FlashEvent.EXIT_FRAME);
      if (habboAirLaunchStage.consumeRenderRequest()) {
        dispatchFrameEvent(habboAirLaunchStage, FlashEvent.RENDER);
      }
      mobileTextInputBridge.sync();
    },
    null,
  );
}
__name(main, "main");
