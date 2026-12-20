var componentStepCount = 35;
var omittedComponentNames = Object.freeze(["HabboDiscordCom"]);
async function installComponents(context, onProgress = null) {
  let componentInstallers = getComponentInstallers();
  // patch 040-loader-progress
  let completedSteps = 0;
  let totalSteps =
    componentInstallers.filter((installer) => installer.preloadAssets != null).length * 2 + componentInstallers.length;
  let lastYieldTime = 0;
  for (let preloadInstaller of componentInstallers)
    try {
      if (preloadInstaller.preloadAssets != null) {
        await preloadInstaller.preloadAssets();
        completedSteps += 2;
        onProgress?.(completedSteps, totalSteps, preloadInstaller.name);
      }
      // end patch 040-loader-progress
    } catch (error) {
      throw (
        console.error(`[HabboAir] Failed while preloading component assets: ${preloadInstaller.name}`, error),
        error
      );
    }
  // patch 040-loader-progress
  for (let installer of componentInstallers) {
    if (performance.now() - lastYieldTime > 16) {
      await new Promise((resolveFrame) => {
        let resumed = false;
        let resumeOnce = () => {
          if (!resumed) {
            resumed = true;
            setTimeout(resolveFrame, 0);
          }
        };
        requestAnimationFrame(resumeOnce);
        setTimeout(resumeOnce, 50);
      });
      lastYieldTime = performance.now();
    }
    // end patch 040-loader-progress
    try {
      installer.install(context);
    } catch (error) {
      throw (
        console.error(
          `[HabboAir] Failed while installing component: ${installer.name}`,
          error instanceof Error
            ? `${error.message}
${error.stack ?? ""}`
            : String(error),
        ),
        error
      );
    }
    completedSteps++;
    // patch 040-loader-progress
    onProgress?.(completedSteps, totalSteps, installer.name);
    // end patch 040-loader-progress
  }
  omittedComponentNames.length > 0;
}
__name(installComponents, "installComponents");
