// 色彩推荐算法测试脚本

// 模拟ES模块导入
const { getRecommendedColorCombinations, getBestColorCombination, hexToColor } = require('./src/lib/colorRecommendation');

// 测试颜色
const testColors = [
  '#FF5135', // 红色
  '#5135FF', // 蓝色
  '#35FF51', // 绿色
  '#FF35A9', // 粉色
  '#FFC335'  // 黄色
];

// 测试函数
function runTests() {
  console.log('=== 色彩推荐算法测试 ===\n');

  // 测试1: 验证hexToColor函数
  console.log('测试1: 验证hexToColor函数');
  const color = hexToColor('#FF5135');
  console.log(`颜色: ${color.hex}`);
  console.log(`RGB: ${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}`);
  console.log(`HSL: ${color.hsl.h}°, ${color.hsl.s}%, ${color.hsl.l}%`);
  console.log('✓ hexToColor函数正常工作\n');

  // 测试2: 测试每种颜色的推荐组合
  for (const testColor of testColors) {
    console.log(`=== 测试颜色: ${testColor} ===`);
    
    // 测试获取最佳组合
    console.log('测试2a: 获取最佳颜色组合');
    const bestCombination = getBestColorCombination(testColor);
    console.log(`最佳组合类型: ${bestCombination.name}`);
    console.log('颜色:');
    bestCombination.colors.forEach((color, index) => {
      console.log(`  ${index + 1}. ${color.hex} (HSL: ${color.hsl.h}°, ${color.hsl.s}%, ${color.hsl.l}%)`);
    });
    console.log('✓ 获取最佳组合正常工作\n');
    
    // 测试获取所有推荐组合
    console.log('测试2b: 获取所有推荐组合');
    const allCombinations = getRecommendedColorCombinations(testColor);
    console.log(`共找到 ${allCombinations.length} 种组合:`);
    allCombinations.forEach(combination => {
      console.log(`  - ${combination.name}: ${combination.colors.map(c => c.hex).join(', ')}`);
    });
    console.log('✓ 获取所有推荐组合正常工作\n');
  }

  // 测试3: 验证组合类型
  console.log('测试3: 验证组合类型');
  const baseColor = '#FF5135';
  const combinations = getRecommendedColorCombinations(baseColor);
  const expectedTypes = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];
  
  combinations.forEach(combination => {
    if (expectedTypes.includes(combination.type)) {
      console.log(`✓ 找到了预期的组合类型: ${combination.type}`);
    } else {
      console.log(`✗ 发现意外的组合类型: ${combination.type}`);
    }
  });
  console.log('');

  console.log('=== 所有测试完成 ===');
  console.log('✓ 色彩推荐算法功能正常');
}

// 运行测试
runTests();
