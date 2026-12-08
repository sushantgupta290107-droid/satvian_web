/** three.js needs WebGL 2. */
export function hasWebGL2() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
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

  let gpu = '';
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* ignore */
  }

  if (saveData || /swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low';
  if (coarse || small) return cores >= 8 && memory >= 6 ? 'medium' : 'low';
  if (cores >= 8 && memory >= 8 && !/intel/i.test(gpu)) return 'high';
  return 'medium';
}
