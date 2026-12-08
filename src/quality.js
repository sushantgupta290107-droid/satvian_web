let webglProbe = null;

function probeWebGL2() {
  if (webglProbe) return webglProbe;
  let supported = false;
  let gpu = '';
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (gl) {
      supported = true;
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    supported = false;
  }
  webglProbe = { supported, gpu };
  return webglProbe;
}

/** three.js needs WebGL 2. */
export function hasWebGL2() {
  return probeWebGL2().supported;
}

/** Pick how much detail the 3D world draws on this device. ?quality=low|medium|high overrides. */
export function detectQuality() {
  const forced = new URLSearchParams(location.search).get('quality');
  if (['low', 'medium', 'high'].includes(forced)) return forced;

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) < 600;
  const saveData = navigator.connection && navigator.connection.saveData;
  const { gpu } = probeWebGL2();

  if (saveData || /swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low';
  if (coarse || small) {
    return cores >= 6 || memory >= 6 || /apple|adreno|mali-g[6789]|immortalis/i.test(gpu) ? 'medium' : 'low';
  }
  if (cores >= 8 && memory >= 8 && !/intel/i.test(gpu)) return 'high';
  return 'medium';
}
