/**
 * 色彩理论算法测试脚本
 * 运行: node test-color-theory.js
 */

// 简单的颜色转换函数 (不依赖外部模块)
function hexToHsl(hex) {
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

function hslToHex(hsl) {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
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

  const toHex = (c) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function normalizeHue(h) {
  return ((h % 360) + 360) % 360;
}

// 配色方案生成函数
function generateComplementary(baseHsl) {
  const complementaryHue = normalizeHue(baseHsl.h + 180);
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: complementaryHue })
  ];
}

function generateTriadic(baseHsl) {
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 120) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
  ];
}

function generateAnalogous(baseHsl) {
  return [
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h - 30) }),
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 30) })
  ];
}

function generateSplitComplementary(baseHsl) {
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 150) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 210) })
  ];
}

function generateTetradic(baseHsl) {
  return [
    hslToHex(baseHsl),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 60) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 180) }),
    hslToHex({ ...baseHsl, h: normalizeHue(baseHsl.h + 240) })
  ];
}

function generateMonochromatic(baseHsl) {
  const variations = [
    { ...baseHsl, l: Math.max(20, baseHsl.l - 30), s: Math.min(100, baseHsl.s + 10) },
    { ...baseHsl, l: Math.max(30, baseHsl.l - 15) },
    baseHsl,
    { ...baseHsl, l: Math.min(80, baseHsl.l + 15) },
    { ...baseHsl, l: Math.min(90, baseHsl.l + 30), s: Math.max(20, baseHsl.s - 10) }
  ];
  return variations.map(hslToHex);
}

function generateHarmony(baseColor, type) {
  const baseHsl = hexToHsl(baseColor);
  
  const harmonyInfo = {
    complementary: { name: '互补色', description: '色轮上相对的颜色，产生强烈对比' },
    triadic: { name: '三色', description: '色轮上等距的三种颜色，平衡且丰富' },
    analogous: { name: '邻近色', description: '色轮上相邻的颜色，和谐统一' },
    splitComplementary: { name: '分裂互补色', description: '一个颜色与其互补色两侧的颜色，对比柔和' },
    tetradic: { name: '四色', description: '色轮上形成矩形的四种颜色，丰富多彩' },
    monochromatic: { name: '单色', description: '相同色相的不同明度和饱和度变化' }
  };

  let colors;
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

function recommendBestHarmony(baseColor) {
  const hsl = hexToHsl(baseColor);
  
  const isWarm = (hsl.h >= 0 && hsl.h <= 60) || (hsl.h >= 300 && hsl.h <= 360);
  const isCool = hsl.h >= 120 && hsl.h <= 270;
  
  if (hsl.s < 20) {
    return generateHarmony(baseColor, 'monochromatic');
  }
  
  if (isWarm) {
    return generateHarmony(baseColor, 'complementary');
  } else if (isCool) {
    return generateHarmony(baseColor, 'analogous');
  } else {
    return generateHarmony(baseColor, 'triadic');
  }
}

// 测试函数
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function runTests() {
  console.log('==============================================');
  console.log('       色彩理论算法测试');
  console.log('==============================================\n');
  
  let passed = 0;
  let failed = 0;
  
  // 测试 1: Hex 到 HSL 转换
  try {
    console.log('测试 1: Hex 到 HSL 转换');
    const red = hexToHsl('#FF0000');
    assert(red.h === 0, '红色色相应为 0');
    assert(red.s === 100, '红色饱和度应为 100');
    assert(red.l === 50, '红色亮度应为 50');
    console.log('  ✓ 红色转换正确');
    
    const green = hexToHsl('#00FF00');
    assert(green.h === 120, '绿色色相应为 120');
    console.log('  ✓ 绿色转换正确');
    
    const blue = hexToHsl('#0000FF');
    assert(blue.h === 240, '蓝色色相应为 240');
    console.log('  ✓ 蓝色转换正确');
    
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 2: HSL 到 Hex 转换
  try {
    console.log('\n测试 2: HSL 到 Hex 转换');
    assert(hslToHex({ h: 0, s: 100, l: 50 }) === '#FF0000', '红色转换');
    assert(hslToHex({ h: 120, s: 100, l: 50 }) === '#00FF00', '绿色转换');
    assert(hslToHex({ h: 240, s: 100, l: 50 }) === '#0000FF', '蓝色转换');
    console.log('  ✓ HSL 到 Hex 转换正确');
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 3: 互补色生成
  try {
    console.log('\n测试 3: 互补色生成');
    const harmony = generateHarmony('#FF0000', 'complementary');
    assert(harmony.type === 'complementary', '类型应为 complementary');
    assert(harmony.colors.length === 2, '应有 2 个颜色');
    assert(harmony.colors[0] === '#FF0000', '第一个颜色应为红色');
    console.log(`  ✓ 红色的互补色: ${harmony.colors[1]}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 4: 三色生成
  try {
    console.log('\n测试 4: 三色生成');
    const harmony = generateHarmony('#FF0000', 'triadic');
    assert(harmony.type === 'triadic', '类型应为 triadic');
    assert(harmony.colors.length === 3, '应有 3 个颜色');
    console.log(`  ✓ 三色方案: ${harmony.colors.join(', ')}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 5: 邻近色生成
  try {
    console.log('\n测试 5: 邻近色生成');
    const harmony = generateHarmony('#FF0000', 'analogous');
    assert(harmony.type === 'analogous', '类型应为 analogous');
    assert(harmony.colors.length === 3, '应有 3 个颜色');
    console.log(`  ✓ 邻近色方案: ${harmony.colors.join(', ')}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 6: 单色生成
  try {
    console.log('\n测试 6: 单色生成');
    const harmony = generateHarmony('#5135FF', 'monochromatic');
    assert(harmony.type === 'monochromatic', '类型应为 monochromatic');
    assert(harmony.colors.length >= 3, '应有至少 3 个颜色');
    console.log(`  ✓ 单色方案: ${harmony.colors.join(', ')}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 7: 智能推荐
  try {
    console.log('\n测试 7: 智能推荐算法');
    
    // 暖色推荐
    const warmRec = recommendBestHarmony('#FF6B6B');
    console.log(`  ✓ 暖色 (#FF6B6B) 推荐: ${warmRec.name} (${warmRec.type})`);
    console.log(`    颜色: ${warmRec.colors.join(', ')}`);
    
    // 冷色推荐
    const coolRec = recommendBestHarmony('#4ECDC4');
    console.log(`  ✓ 冷色 (#4ECDC4) 推荐: ${coolRec.name} (${coolRec.type})`);
    console.log(`    颜色: ${coolRec.colors.join(', ')}`);
    
    // 低饱和度推荐
    const grayRec = recommendBestHarmony('#808080');
    console.log(`  ✓ 灰色 (#808080) 推荐: ${grayRec.name} (${grayRec.type})`);
    console.log(`    颜色: ${grayRec.colors.join(', ')}`);
    
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试 8: 所有配色方案
  try {
    console.log('\n测试 8: 生成所有配色方案');
    const types = ['complementary', 'triadic', 'analogous', 'splitComplementary', 'tetradic', 'monochromatic'];
    const baseColor = '#5135FF';
    
    types.forEach(type => {
      const harmony = generateHarmony(baseColor, type);
      console.log(`  ✓ ${harmony.name} (${harmony.colors.length} 色)`);
    });
    
    passed++;
  } catch (e) {
    console.log(`  ✗ 失败: ${e.message}`);
    failed++;
  }
  
  // 测试总结
  console.log('\n==============================================');
  console.log(`       测试完成: ${passed} 通过, ${failed} 失败`);
  console.log('==============================================');
  
  return { passed, failed };
}

// 运行测试
const results = runTests();
process.exit(results.failed > 0 ? 1 : 0);
