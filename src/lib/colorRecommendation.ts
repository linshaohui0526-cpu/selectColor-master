// 色彩推荐算法库

// 颜色类型定义
export interface Color {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

// 颜色组合类型
export interface ColorCombination {
  name: string;
  colors: Color[];
  type: 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';
}

// 将十六进制颜色转换为Color对象
export function hexToColor(hex: string): Color {
  // 移除#符号
  hex = hex.replace('#', '');
  
  // 解析RGB值
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  // 转换为HSL
  const hsl = rgbToHsl(r, g, b);
  
  return {
    hex: `#${hex}`,
    rgb: { r, g, b },
    hsl
  };
}

// 将RGB转换为HSL
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    
    h /= 6;
  }
  
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

// 将HSL转换为十六进制颜色
function hslToHex(h: number, s: number, l: number): string {
  h /= 360;
  s /= 100;
  l /= 100;
  
  let r, g, b;
  
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// 生成互补色
function generateComplementary(color: Color): Color[] {
  const complementaryH = (color.hsl.h + 180) % 360;
  const complementary = hexToColor(hslToHex(complementaryH, color.hsl.s, color.hsl.l));
  return [color, complementary];
}

// 生成类似色
function generateAnalogous(color: Color): Color[] {
  const analogousColors: Color[] = [color];
  const step = 30;
  
  // 添加左右两侧的类似色
  for (let i = 1; i <= 3; i++) {
    const leftH = (color.hsl.h - step * i + 360) % 360;
    const rightH = (color.hsl.h + step * i) % 360;
    
    analogousColors.unshift(hexToColor(hslToHex(leftH, color.hsl.s, color.hsl.l)));
    analogousColors.push(hexToColor(hslToHex(rightH, color.hsl.s, color.hsl.l)));
  }
  
  return analogousColors;
}

// 生成三角色
function generateTriadic(color: Color): Color[] {
  const triadicColors: Color[] = [color];
  const step = 120;
  
  for (let i = 1; i <= 2; i++) {
    const h = (color.hsl.h + step * i) % 360;
    triadicColors.push(hexToColor(hslToHex(h, color.hsl.s, color.hsl.l)));
  }
  
  return triadicColors;
}

// 生成分裂互补色
function generateSplitComplementary(color: Color): Color[] {
  const splitComplementaryColors: Color[] = [color];
  const complementaryH = (color.hsl.h + 180) % 360;
  const step = 30;
  
  const split1H = (complementaryH - step + 360) % 360;
  const split2H = (complementaryH + step) % 360;
  
  splitComplementaryColors.push(hexToColor(hslToHex(split1H, color.hsl.s, color.hsl.l)));
  splitComplementaryColors.push(hexToColor(hslToHex(split2H, color.hsl.s, color.hsl.l)));
  
  return splitComplementaryColors;
}

// 生成四角色
function generateTetradic(color: Color): Color[] {
  const tetradicColors: Color[] = [color];
  const step = 90;
  
  for (let i = 1; i <= 3; i++) {
    const h = (color.hsl.h + step * i) % 360;
    tetradicColors.push(hexToColor(hslToHex(h, color.hsl.s, color.hsl.l)));
  }
  
  return tetradicColors;
}

// 生成单色
function generateMonochromatic(color: Color): Color[] {
  const monochromaticColors: Color[] = [];
  const step = 10;
  
  // 生成不同亮度的同色系颜色
  for (let i = -3; i <= 3; i++) {
    const l = Math.max(0, Math.min(100, color.hsl.l + step * i));
    monochromaticColors.push(hexToColor(hslToHex(color.hsl.h, color.hsl.s, l)));
  }
  
  return monochromaticColors;
}

// 获取所有推荐的颜色组合
export function getRecommendedColorCombinations(baseColorHex: string): ColorCombination[] {
  const baseColor = hexToColor(baseColorHex);
  const combinations: ColorCombination[] = [];
  
  // 互补色
  combinations.push({
    name: 'Complementary',
    colors: generateComplementary(baseColor),
    type: 'complementary'
  });
  
  // 类似色
  combinations.push({
    name: 'Analogous',
    colors: generateAnalogous(baseColor).slice(1, 4), // 取中间三个颜色
    type: 'analogous'
  });
  
  // 三角色
  combinations.push({
    name: 'Triadic',
    colors: generateTriadic(baseColor),
    type: 'triadic'
  });
  
  // 分裂互补色
  combinations.push({
    name: 'Split Complementary',
    colors: generateSplitComplementary(baseColor),
    type: 'split-complementary'
  });
  
  // 四角色
  combinations.push({
    name: 'Tetradic',
    colors: generateTetradic(baseColor),
    type: 'tetradic'
  });
  
  // 单色
  combinations.push({
    name: 'Monochromatic',
    colors: generateMonochromatic(baseColor).slice(2, 5), // 取中间三个颜色
    type: 'monochromatic'
  });
  
  return combinations;
}

// 获取最佳推荐颜色组合（基于色彩和谐度评分）
export function getBestColorCombination(baseColorHex: string): ColorCombination {
  const combinations = getRecommendedColorCombinations(baseColorHex);
  
  // 这里可以实现更复杂的评分算法
  // 简单起见，我们返回三角色组合，它通常是最和谐且用途广泛的
  return combinations.find(c => c.type === 'triadic') || combinations[0];
}

// 获取随机推荐颜色组合
export function getRandomColorCombination(baseColorHex: string): ColorCombination {
  const combinations = getRecommendedColorCombinations(baseColorHex);
  const randomIndex = Math.floor(Math.random() * combinations.length);
  return combinations[randomIndex];
}

// 验证颜色是否有效
export function isValidHexColor(hex: string): boolean {
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexRegex.test(hex);
}

// 生成随机颜色
export function generateRandomColor(): string {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}
