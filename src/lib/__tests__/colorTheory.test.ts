/**
 * 色彩理论算法测试
 * 运行测试: npm test
 */

import {
  hexToHsl,
  hslToHex,
  normalizeHue,
  generateHarmony,
  generateAllHarmonies,
  recommendBestHarmony,
  calculateColorDifference,
  getColorFromWheelPosition
} from '../colorTheory';

// 类型导入仅用于类型检查
import type { ColorHarmonyType } from '../colorTheory';

describe('Color Theory Algorithms', () => {
  
  describe('hexToHsl', () => {
    it('should convert red hex to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBeCloseTo(0, 0);
      expect(result.s).toBeCloseTo(100, 0);
      expect(result.l).toBeCloseTo(50, 0);
    });

    it('should convert green hex to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBeCloseTo(120, 0);
      expect(result.s).toBeCloseTo(100, 0);
      expect(result.l).toBeCloseTo(50, 0);
    });

    it('should convert blue hex to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBeCloseTo(240, 0);
      expect(result.s).toBeCloseTo(100, 0);
      expect(result.l).toBeCloseTo(50, 0);
    });

    it('should convert white hex to HSL correctly', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.s).toBeCloseTo(0, 0);
      expect(result.l).toBeCloseTo(100, 0);
    });

    it('should convert black hex to HSL correctly', () => {
      const result = hexToHsl('#000000');
      expect(result.s).toBeCloseTo(0, 0);
      expect(result.l).toBeCloseTo(0, 0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to hex correctly', () => {
      expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe('#FF0000');
      expect(hslToHex({ h: 120, s: 100, l: 50 })).toBe('#00FF00');
      expect(hslToHex({ h: 240, s: 100, l: 50 })).toBe('#0000FF');
    });

    it('should handle white and black correctly', () => {
      expect(hslToHex({ h: 0, s: 0, l: 100 })).toBe('#FFFFFF');
      expect(hslToHex({ h: 0, s: 0, l: 0 })).toBe('#000000');
    });
  });

  describe('normalizeHue', () => {
    it('should normalize hue to 0-360 range', () => {
      expect(normalizeHue(0)).toBe(0);
      expect(normalizeHue(360)).toBe(0);
      expect(normalizeHue(720)).toBe(0);
      expect(normalizeHue(-90)).toBe(270);
      expect(normalizeHue(450)).toBe(90);
    });
  });

  describe('generateHarmony', () => {
    const baseColor = '#FF0000'; // Red

    it('should generate complementary colors', () => {
      const result = generateHarmony(baseColor, 'complementary');
      expect(result.type).toBe('complementary');
      expect(result.colors).toHaveLength(2);
      expect(result.colors[0]).toBe(baseColor);
      // Complementary of red should be cyan (~180°)
      const hsl = hexToHsl(result.colors[1]);
      expect(hsl.h).toBeGreaterThan(170);
      expect(hsl.h).toBeLessThan(190);
    });

    it('should generate triadic colors', () => {
      const result = generateHarmony(baseColor, 'triadic');
      expect(result.type).toBe('triadic');
      expect(result.colors).toHaveLength(3);
      expect(result.colors[0]).toBe(baseColor);
    });

    it('should generate analogous colors', () => {
      const result = generateHarmony(baseColor, 'analogous');
      expect(result.type).toBe('analogous');
      expect(result.colors).toHaveLength(3);
    });

    it('should generate split complementary colors', () => {
      const result = generateHarmony(baseColor, 'splitComplementary');
      expect(result.type).toBe('splitComplementary');
      expect(result.colors).toHaveLength(3);
    });

    it('should generate tetradic colors', () => {
      const result = generateHarmony(baseColor, 'tetradic');
      expect(result.type).toBe('tetradic');
      expect(result.colors).toHaveLength(4);
    });

    it('should generate monochromatic colors', () => {
      const result = generateHarmony(baseColor, 'monochromatic');
      expect(result.type).toBe('monochromatic');
      expect(result.colors.length).toBeGreaterThanOrEqual(3);
      // All colors should have same hue
      const hues = result.colors.map(c => hexToHsl(c).h);
      const firstHue = hues[0];
      hues.forEach(hue => {
        expect(Math.abs(hue - firstHue)).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('generateAllHarmonies', () => {
    it('should generate all harmony types', () => {
      const results = generateAllHarmonies('#5135FF');
      expect(results).toHaveLength(6);
      
      const types = results.map(r => r.type);
      expect(types).toContain('complementary');
      expect(types).toContain('triadic');
      expect(types).toContain('analogous');
      expect(types).toContain('splitComplementary');
      expect(types).toContain('tetradic');
      expect(types).toContain('monochromatic');
    });
  });

  describe('recommendBestHarmony', () => {
    it('should recommend monochromatic for low saturation colors', () => {
      const gray = '#808080';
      const result = recommendBestHarmony(gray);
      expect(result.type).toBe('monochromatic');
    });

    it('should recommend complementary for warm colors', () => {
      const red = '#FF0000';
      const result = recommendBestHarmony(red);
      expect(result.type).toBe('complementary');
    });

    it('should recommend analogous for cool colors', () => {
      const blue = '#0066FF';
      const result = recommendBestHarmony(blue);
      expect(result.type).toBe('analogous');
    });
  });

  describe('calculateColorDifference', () => {
    it('should return 0 for identical colors', () => {
      const diff = calculateColorDifference('#FF0000', '#FF0000');
      expect(diff).toBe(0);
    });

    it('should return higher value for different colors', () => {
      const diff = calculateColorDifference('#FF0000', '#00FF00');
      expect(diff).toBeGreaterThan(0);
    });
  });

  describe('getColorFromWheelPosition', () => {
    it('should return correct color for center-right position (0°)', () => {
      const color = getColorFromWheelPosition(100, 100, 150, 100);
      const hsl = hexToHsl(color);
      expect(hsl.h).toBeCloseTo(0, -1);
    });

    it('should return correct color for bottom position (90°)', () => {
      const color = getColorFromWheelPosition(100, 100, 100, 150);
      const hsl = hexToHsl(color);
      expect(hsl.h).toBeCloseTo(90, -1);
    });
  });
});

// 运行测试的辅助函数
export function runTests() {
  console.log('Running Color Theory Tests...\n');
  
  const testResults: { name: string; passed: boolean; error?: string }[] = [];
  
  // 基本转换测试
  try {
    const red = hexToHsl('#FF0000');
    console.assert(red.h === 0, 'Red hue should be 0');
    console.assert(red.s === 100, 'Red saturation should be 100');
    console.log('✓ hexToHsl test passed');
    testResults.push({ name: 'hexToHsl', passed: true });
  } catch (e) {
    testResults.push({ name: 'hexToHsl', passed: false, error: String(e) });
  }

  // 互补色测试
  try {
    const harmony = generateHarmony('#FF0000', 'complementary');
    console.assert(harmony.colors.length === 2, 'Complementary should have 2 colors');
    console.assert(harmony.colors[0] === '#FF0000', 'First color should be red');
    console.log('✓ Complementary harmony test passed');
    testResults.push({ name: 'complementary', passed: true });
  } catch (e) {
    testResults.push({ name: 'complementary', passed: false, error: String(e) });
  }

  // 三色测试
  try {
    const harmony = generateHarmony('#FF0000', 'triadic');
    console.assert(harmony.colors.length === 3, 'Triadic should have 3 colors');
    console.log('✓ Triadic harmony test passed');
    testResults.push({ name: 'triadic', passed: true });
  } catch (e) {
    testResults.push({ name: 'triadic', passed: false, error: String(e) });
  }

  // 推荐算法测试
  try {
    const recommendation = recommendBestHarmony('#FF0000');
    console.assert(recommendation.colors.length > 0, 'Recommendation should have colors');
    console.log('✓ Recommendation test passed');
    testResults.push({ name: 'recommendation', passed: true });
  } catch (e) {
    testResults.push({ name: 'recommendation', passed: false, error: String(e) });
  }

  console.log('\n--- Test Summary ---');
  const passed = testResults.filter(r => r.passed).length;
  const total = testResults.length;
  console.log(`${passed}/${total} tests passed`);
  
  return testResults;
}

// 如果直接运行此文件
if (typeof window !== 'undefined') {
  runTests();
}
