/**
 * 色彩理论算法库
 * 提供基于色轮的色彩和谐配色方案生成
 */

export type ColorHarmonyType = 
  | 'complementary'   // 互补色
  | 'triadic'         // 三色
  | 'analogous'       // 邻近色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'        // 四色/矩形
  | 'monochromatic';  // 单色

export interface ColorHarmony {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
}

// HSL 颜色接口
export interface HSLColor {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

/**
 * 将 Hex 颜色转换为 HSL
 */
export function hexToHsl(hex: string): HSLColor {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 颜色转换为 Hex
 */
export function hslToHex(hsl: HSLColor): string {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 确保色相值在 0-360 范围内
 */
export function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

/**
 * 生成互补色方案 (180°)
 */
function generateComplementary(baseHsl: HSLColor): string[] {
  const complementaryHue = normalizeHue(baseHsl.h + 180);
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: complementaryHue })
  ];
}

/**
 * 生成三色方案 (120° 等距)
 */
function generateTriadic(baseHsl: HSLColor): string[] {
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 120) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
  ];
}

/**
 * 生成邻近色方案 (±30°)
 */
function generateAnalogous(baseHsl: HSLColor): string[] {
  return [
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h - 30) }),
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 30) })
  ];
}

/**
 * 生成分裂互补色方案 (150° 和 210°)
 */
function generateSplitComplementary(baseHsl: HSLColor): string[] {
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 150) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 210) })
  ];
}

/**
 * 生成四色/矩形方案 (60° 和 180° 偏移)
 */
function generateTetradic(baseHsl: HSLColor): string[] {
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 60) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 180) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
  ];
}

/**
 * 生成单色方案 (相同色相，不同亮度/饱和度)
 */
function generateMonochromatic(baseHsl: HSLColor): string[] {
  const variations = [
    { ...baseHsl, l: Math.max(20, baseHsl.l - 30), s: Math.min(100, baseHsl.s + 10) },
    { ...baseHsl, l: Math.max(30, baseHsl.l - 15) },
    baseHsl,
    { ...baseHsl, l: Math.min(80, baseHsl.l + 15) },
    { ...baseHsl, l: Math.min(90, baseHsl.l + 30), s: Math.max(20, baseHsl.s - 10) }
  ];
  return variations.map(hslToHex);
}

/**
 * 生成指定类型的色彩和谐方案
 */
export function generateHarmony(
  baseColor: string, 
  type: ColorHarmonyType
): ColorHarmony {
  const baseHsl = hexToHsl(baseColor);
  
  const harmonyInfo: Record<ColorHarmonyType, { name: string; description: string }> = {
    complementary: {
      name: '互补色',
      description: '色轮上相对的颜色，产生强烈对比'
    },
    triadic: {
      name: '三色',
      description: '色轮上等距的三种颜色，平衡且丰富'
    },
    analogous: {
      name: '邻近色',
      description: '色轮上相邻的颜色，和谐统一'
    },
    splitComplementary: {
      name: '分裂互补色',
      description: '一个颜色与其互补色两侧的颜色，对比柔和'
    },
    tetradic: {
      name: '四色',
      description: '色轮上形成矩形的四种颜色，丰富多彩'
    },
    monochromatic: {
      name: '单色',
      description: '相同色相的不同明度和饱和度变化'
    }
  };

  let colors: string[];
  switch (type) {
    case 'complementary':
      colors = generateComplementary(baseHsl);
      break;
    case 'triadic':
      colors = generateTriadic(baseHsl);
      break;
    case 'analogous':
      colors = generateAnalogous(baseHsl);
      break;
    case 'splitComplementary':
      colors = generateSplitComplementary(baseHsl);
      break;
    case 'tetradic':
      colors = generateTetradic(baseHsl);
      break;
    case 'monochromatic':
      colors = generateMonochromatic(baseHsl);
      break;
    default:
      colors = [baseColor];
  }

  return {
    type,
    ...harmonyInfo[type],
    colors
  };
}

/**
 * 生成所有类型的色彩和谐方案
 */
export function generateAllHarmonies(baseColor: string): ColorHarmony[] {
  const types: ColorHarmonyType[] = [
    'complementary',
    'triadic',
    'analogous',
    'splitComplementary',
    'tetradic',
    'monochromatic'
  ];
  
  return types.map(type => generateHarmony(baseColor, type));
}

/**
 * 根据色轮位置计算颜色 (用于色轮选择)
 */
export function getColorFromWheelPosition(
  centerX: number, 
  centerY: number, 
  x: number, 
  y: number,
  saturation: number = 80,
  lightness: number = 50
): string {
  const dx = x - centerX;
  const dy = y - centerY;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const hue = normalizeHue(angle);
  
  return hslToHex({ h: hue, s: saturation, l: lightness });
}

/**
 * 获取色轮上某颜色的位置坐标
 */
export function getWheelPositionFromColor(
  color: string,
  centerX: number,
  centerY: number,
  radius: number
): { x: number; y: number } {
  const hsl = hexToHsl(color);
  const angle = (hsl.h - 90) * (Math.PI / 180); // -90 度调整使 0 度在顶部
  
  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle)
  };
}

/**
 * 计算两个颜色之间的色差 (基于 HSL)
 */
export function calculateColorDifference(color1: string, color2: string): number {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  const hDiff = Math.abs(hsl1.h - hsl2.h);
  const sDiff = Math.abs(hsl1.s - hsl2.s);
  const lDiff = Math.abs(hsl1.l - hsl2.l);
  
  // 归一化色差计算
  return Math.sqrt(
    Math.pow(Math.min(hDiff, 360 - hDiff) / 180, 2) +
    Math.pow(sDiff / 100, 2) +
    Math.pow(lDiff / 100, 2)
  );
}

/**
 * 推荐最佳配色方案
 * 根据基础颜色自动选择最适合的配色类型
 */
export function recommendBestHarmony(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  
  // 根据色相选择最适合的配色方案
  // 暖色调 (红、橙、黄) 适合互补色或分裂互补色
  // 冷色调 (蓝、绿、紫) 适合邻近色或三色
  // 中性色适合单色
  
  const isWarm = hsl.h >= 0 && hsl.h <= 60 || hsl.h >= 300 && hsl.h <= 360;
  const isCool = hsl.h >= 120 && hsl.h <= 270;
  
  if (hsl.s < 20) {
    // 低饱和度，推荐单色方案
    return generateHarmony(baseColor, 'monochromatic');
  }
  
  if (isWarm) {
    // 暖色调推荐互补色，产生强烈对比
    return generateHarmony(baseColor, 'complementary');
  } else if (isCool) {
    // 冷色调推荐邻近色，营造和谐感
    return generateHarmony(baseColor, 'analogous');
  } else {
    // 其他情况推荐三色方案
    return generateHarmony(baseColor, 'triadic');
  }
}
