async function describeUnavailableRenderer(i, e) {
  let t = [
    `Requested renderer: ${i}`,
    `Secure context: ${globalThis.isSecureContext}`,
    `User agent: ${navigator.userAgent}`,
    "Fresh backend checks after initialization failure (Pixi may cache its own results):",
  ];
  try {
    let context = document
      .createElement("canvas")
      .getContext("webgl", { stencil: true, failIfMajorPerformanceCaveat: e.failIfMajorPerformanceCaveat ?? false });
    let stencil = context?.getContextAttributes()?.stencil ?? false;
    t.push(
      context == null
        ? "WebGL: no context returned"
        : `WebGL: context created; stencil=${stencil}; contextLost=${context.isContextLost()}`,
    );
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch (error) {
    t.push(`WebGL: ${graphicsErrorMessage(error)}`);
  }
  try {
    if (navigator.gpu == null) t.push("WebGPU: navigator.gpu unavailable");
    else {
      let r = await graphicsProbeWithTimeout(navigator.gpu.requestAdapter(), "requestAdapter");
      if (r == null) t.push("WebGPU: requestAdapter returned null");
      else {
        let info = r.info;
        t.push(
          `WebGPU adapter: ${[info.vendor, info.architecture, info.device].filter(Boolean).join(" ") || "unknown"}`,
        );
        (await graphicsProbeWithTimeout(r.requestDevice(), "requestDevice")).destroy();
        t.push("WebGPU: requestDevice succeeded; rendering not checked");
      }
    }
  } catch (error) {
    t.push(`WebGPU: ${graphicsErrorMessage(error)}`);
  }
  return t.join(`
`);
}
__name(describeUnavailableRenderer, "describeUnavailableRenderer");
function graphicsProbeWithTimeout(i, e) {
  let t;
  return Promise.race([
    i,
    new Promise((r, a) => {
      t = setTimeout(() => a(new Error(`${e} timed out after 3 seconds`)), 3e3);
    }),
  ]).finally(() => clearTimeout(t));
}
__name(graphicsProbeWithTimeout, "graphicsProbeWithTimeout");
function graphicsErrorMessage(i) {
  return i instanceof Error ? `${i.name}: ${i.message}` : String(i);
}
__name(graphicsErrorMessage, "graphicsErrorMessage");
function readRendererName(i) {
  if ("gl" in i) {
    let e = i.gl;
    let extension = e.getExtension("WEBGL_debug_renderer_info");
    let parameter = e.getParameter(extension?.UNMASKED_RENDERER_WEBGL ?? e.RENDERER);
    return typeof parameter == "string" && parameter.length > 0 ? parameter : null;
  }
  if ("gpu" in i) {
    let info = i.gpu.adapter.info;
    return info == null
      ? null
      : info.description || [info.vendor, info.architecture, info.device].filter(Boolean).join(" ") || null;
  }
  return null;
}
__name(readRendererName, "readRendererName");
function showRendererFallbackNotice() {
  let host = RendererSettings.host;
  if (host == null || host.backend === "canvas" || host.preference === host.backend) return;
  let element = document.createElement("div");
  element.setAttribute("role", "status");
  element.style.cssText =
    "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:10000;max-width:90vw;padding:12px;background:#222;color:white;font:14px sans-serif;border:1px solid #aaa;border-radius:6px";
  element.append(
    `${rendererBackendLabels[host.preference]} is unavailable. Using ${rendererBackendLabels[host.backend]} for this session. `,
  );
  let element2 = document.createElement("button");
  element2.textContent = "OK";
  element2.addEventListener("click", () => element.remove());
  element.append(element2);
  document.body.append(element);
}
__name(showRendererFallbackNotice, "showRendererFallbackNotice");
