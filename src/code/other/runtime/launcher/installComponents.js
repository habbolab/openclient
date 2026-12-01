var componentStepCount = 35;
var omittedComponentNames = Object.freeze(["HabboDiscordCom"]);
async function installComponents(a, e = null) {
  let r = getComponentInstallers();
  // patch 040-loader-progress
  let t = 0;
  let h = r.filter((i) => i.preloadAssets != null).length * 2 + r.length;
  let w = 0;
  for (let i of r)
    try {
      if (i.preloadAssets != null) {
        await i.preloadAssets();
        t += 2;
        e?.(t, h, i.name);
      }
      // end patch 040-loader-progress
    } catch (s) {
      throw (console.error(`[HabboAir] Failed while preloading component assets: ${i.name}`, s), s);
    }
  // patch 040-loader-progress
  for (let i of r) {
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
    } catch (s) {
      throw (
        console.error(
          `[HabboAir] Failed while installing component: ${i.name}`,
          s instanceof Error
            ? `${s.message}
${s.stack ?? ""}`
            : String(s),
        ),
        s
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
