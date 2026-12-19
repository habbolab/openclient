async function describeUnavailableRenderer(i, e) {
  let t = [
    `Requested renderer: ${i}`,
    `Secure context: ${globalThis.isSecureContext}`,
    `User agent: ${navigator.userAgent}`,
    "Fresh backend checks after initialization failure (Pixi may cache its own results):",
  ];
  try {
    let a = document
      .createElement("canvas")
      .getContext("webgl", { stencil: true, failIfMajorPerformanceCaveat: e.failIfMajorPerformanceCaveat ?? false });
    let s = a?.getContextAttributes()?.stencil ?? false;
    t.push(
      a == null
        ? "WebGL: no context returned"
        : `WebGL: context created; stencil=${s}; contextLost=${a.isContextLost()}`,
    );
    a?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch (r) {
    t.push(`WebGL: ${graphicsErrorMessage(r)}`);
  }
  try {
    if (navigator.gpu == null) t.push("WebGPU: navigator.gpu unavailable");
    else {
      let r = await graphicsProbeWithTimeout(navigator.gpu.requestAdapter(), "requestAdapter");
      if (r == null) t.push("WebGPU: requestAdapter returned null");
      else {
        let a = r.info;
        t.push(`WebGPU adapter: ${[a.vendor, a.architecture, a.device].filter(Boolean).join(" ") || "unknown"}`);
        (await graphicsProbeWithTimeout(r.requestDevice(), "requestDevice")).destroy();
        t.push("WebGPU: requestDevice succeeded; rendering not checked");
      }
    }
  } catch (r) {
    t.push(`WebGPU: ${graphicsErrorMessage(r)}`);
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
    let t = e.getExtension("WEBGL_debug_renderer_info");
    let r = e.getParameter(t?.UNMASKED_RENDERER_WEBGL ?? e.RENDERER);
    return typeof r == "string" && r.length > 0 ? r : null;
  }
  if ("gpu" in i) {
    let e = i.gpu.adapter.info;
    return e == null ? null : e.description || [e.vendor, e.architecture, e.device].filter(Boolean).join(" ") || null;
  }
  return null;
}
__name(readRendererName, "readRendererName");
function showRendererFallbackNotice() {
  let i = RendererSettings.host;
  if (i == null || i.backend === "canvas" || i.preference === i.backend) return;
  let e = document.createElement("div");
  e.setAttribute("role", "status");
  e.style.cssText =
    "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:10000;max-width:90vw;padding:12px;background:#222;color:white;font:14px sans-serif;border:1px solid #aaa;border-radius:6px";
  e.append(
    `${rendererBackendLabels[i.preference]} is unavailable. Using ${rendererBackendLabels[i.backend]} for this session. `,
  );
  let t = document.createElement("button");
  t.textContent = "OK";
  t.addEventListener("click", () => e.remove());
  e.append(t);
  document.body.append(e);
}
__name(showRendererFallbackNotice, "showRendererFallbackNotice");
