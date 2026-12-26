let key = "stay-v01",
  sdk,
  version = 0;
export async function load() {
  try {
    if (!XHS) return JSON.parse(localStorage.getItem(key));
    let x = window.xhs;
    if (!x || !x.miniTool) return;
    sdk = x.miniTool;
    let opts = x.launchOptions;
    if ((!opts || !opts.miniToolEnv) && sdk.getLaunchOptions)
      opts = await sdk.getLaunchOptions();
    if (!opts || !opts.miniToolEnv) return;
    version = Math.floor(opts.miniToolEnv.buildVersion / 1000);
    safe();
    if (version >= 9460 && sdk.getStorage) {
      let r = await sdk.getStorage({ key });
      if (r.errMsg === "getStorage:ok") return JSON.parse(r.data);
    }
  } catch (e) {}
}
export async function safe() {
  try {
    if (version >= 9490 && sdk.getWindowInfo) {
      let r = await sdk.getWindowInfo(),
        top = r.safeArea ? r.safeArea.top : 0;
      for (let k of Object.keys(r.menuButtons || {})) {
        let b = r.menuButtons[k];
        if (b) top = Math.max(top, b.bottom || 0);
      }
      if (top) document.body.style.setProperty("--top", top + 6 + "px");
    }
  } catch (e) {}
}
export async function save(best) {
  try {
    let data = JSON.stringify(best);
    if (!XHS) {
      localStorage.setItem(key, data);
      return true;
    }
    if (version >= 9460 && sdk.setStorage)
      return (await sdk.setStorage({ key, data })).errMsg === "setStorage:ok";
  } catch (e) {}
  return false;
}
