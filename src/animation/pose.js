// Pózok keverése és kulcspózok közti átmenet.
import { BASE_POSE } from '../../content/animations/base-pose.js';
import { clamp, smooth } from '../core/math.js';

export const pose = (o, b = BASE_POSE) => ({ ...b, ...o });

export const mixPose = (a, b, k) => {
  const o = {};
  for (const i in BASE_POSE) o[i] = a[i] + (b[i] - a[i]) * k;
  return o;
};

export const keyframes = (t, K) => {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++)
    if (t < K[i][0]) return mixPose(K[i - 1][1], K[i][1], smooth((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return K[K.length - 1][1];
};

// folyamatos görbe a kulcspózokon át (nem áll meg minden kulcsnál)
export const hermiteKeys = (t, K) => {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const [t0, a] = K[i],
    [t1, b] = K[i + 1],
    h = t1 - t0,
    u = clamp((t - t0) / h, 0, 1),
    p = K[i - 1],
    n = K[i + 2],
    o = {},
    u2 = u * u,
    u3 = u2 * u;
  for (const k in BASE_POSE) {
    const d = (b[k] - a[k]) / h,
      m0 = p ? ((a[k] - p[1][k]) / (t0 - p[0]) + d) / 2 : d,
      m1 = n ? (d + (n[1][k] - b[k]) / (n[0] - t1)) / 2 : d;
    o[k] = (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * h * m1;
  }
  return o;
};
