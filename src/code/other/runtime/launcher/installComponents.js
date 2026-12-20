var componentStepCount = 35;
var omittedComponentNames = Object.freeze(["HabboDiscordCom"]);
async function installComponents(a, e = null) {
  let componentInstallers = getComponentInstallers();
  // patch 040-loader-progress
  let t = 0;
  let h = componentInstallers.filter((i) => i.preloadAssets != null).length * 2 + componentInstallers.length;
  let w = 0;
  for (let i of componentInstallers)
    try {
      if (i.preloadAssets != null) {
        await i.preloadAssets();
        t += 2;
        e?.(t, h, i.name);
      }
      // end patch 040-loader-progress
    } catch (error) {
      throw (console.error(`[HabboAir] Failed while preloading component assets: ${i.name}`, error), error);
    }
  // patch 040-loader-progress
  for (let i of componentInstallers) {
    if (performance.now() - w > 16) {
      await new Promise((f) => {
        let d = false;
        let g = () => {
          if (!d) {
            d = true;
            setTimeout(f, 0);
          }
        };
        requestAnimationFrame(g);
        setTimeout(g, 50);
      });
      w = performance.now();
    }
    // end patch 040-loader-progress
    try {
      i.install(a);
    } catch (error) {
      throw (
        console.error(
          `[HabboAir] Failed while installing component: ${i.name}`,
          error instanceof Error
            ? `${error.message}
${error.stack ?? ""}`
            : String(error),
        ),
        error
      );
    }
    t++;
    // patch 040-loader-progress
    e?.(t, h, i.name);
    // end patch 040-loader-progress
  }
  omittedComponentNames.length > 0;
}
__name(installComponents, "installComponents");
