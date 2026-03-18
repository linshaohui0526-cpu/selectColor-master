'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  generateAllHarmonies, 
  recommendBestHarmony,
  ColorHarmonyType,
  ColorHarmony 
} from '@/lib/colorTheory';
import { 
  Sparkles, 
  Palette, 
  Lightbulb, 
  Check,
  RefreshCw,
  Wand2
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommend';

interface ColorPickerPanelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
}

// 配色方案类型标签 (用于显示)
const _harmonyTypeLabels: Record<ColorHarmonyType, string> = {
  complementary: '互补色',
  triadic: '三色',
  analogous: '邻近色',
  splitComplementary: '分裂互补',
  tetradic: '四色',
  monochromatic: '单色'
};

export function ColorPickerPanel({ 
  colors, 
  onColorsChange, 
  maxColors = 8 
}: ColorPickerPanelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [baseColor, setBaseColor] = useState(colors[0] || '#5135FF');
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmonyType>('complementary');
  const [recommendations, setRecommendations] = useState<ColorHarmony[]>([]);
  const [bestRecommendation, setBestRecommendation] = useState<ColorHarmony | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(false);
  
  // 使用 ref 存储防抖定时器
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 使用 ref 存储待应用的颜色，避免频繁更新状态
  const pendingColorRef = useRef<string | null>(null);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // 应用推荐颜色的防抖函数
  const applyRecommendationDebounced = useCallback((color: string) => {
    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    pendingColorRef.current = color;
    
    // 设置新的定时器，延迟 150ms 执行
    debounceTimerRef.current = setTimeout(() => {
      if (pendingColorRef.current && mode === 'recommend') {
        const all = generateAllHarmonies(pendingColorRef.current);
        setRecommendations(all);
        const best = recommendBestHarmony(pendingColorRef.current);
        setBestRecommendation(best);
        onColorsChange(best.colors.slice(0, maxColors));
        pendingColorRef.current = null;
      }
    }, 150);
  }, [mode, maxColors, onColorsChange]);

  // 处理基础颜色变化
  const handleBaseColorChange = useCallback((color: string) => {
    setBaseColor(color);
    
    if (mode === 'recommend') {
      // 使用防抖延迟应用推荐
      applyRecommendationDebounced(color);
    }
  }, [mode, applyRecommendationDebounced]);

  // 切换到推荐模式
  const switchToRecommendMode = useCallback(() => {
    setMode('recommend');
    const all = generateAllHarmonies(baseColor);
    setRecommendations(all);
    const best = recommendBestHarmony(baseColor);
    setBestRecommendation(best);
    setShowRecommendations(true);
    onColorsChange(best.colors.slice(0, maxColors));
  }, [baseColor, maxColors, onColorsChange]);

  // 切换到自由模式
  const switchToFreeMode = useCallback(() => {
    setMode('free');
    setShowRecommendations(false);
    // 保持当前颜色，但允许用户自由编辑
  }, []);

  // 应用特定的配色方案
  const applyHarmony = useCallback((harmony: ColorHarmony) => {
    setSelectedHarmony(harmony.type);
    onColorsChange(harmony.colors.slice(0, maxColors));
  }, [maxColors, onColorsChange]);

  // 重新生成推荐
  const refreshRecommendations = useCallback(() => {
    const all = generateAllHarmonies(baseColor);
    setRecommendations(all);
    const best = recommendBestHarmony(baseColor);
    setBestRecommendation(best);
  }, [baseColor]);

  // 添加颜色到当前选择
  const addColor = useCallback((color: string) => {
    if (colors.length < maxColors && !colors.includes(color)) {
      onColorsChange([...colors, color]);
    }
  }, [colors, maxColors, onColorsChange]);

  // 移除颜色
  const removeColor = useCallback((index: number) => {
    if (colors.length > 1) {
      onColorsChange(colors.filter((_, i) => i !== index));
    }
  }, [colors, onColorsChange]);

  // 更新单个颜色
  const updateColor = useCallback((index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    onColorsChange(newColors);
  }, [colors, onColorsChange]);

  return (
    <div className="space-y-6">
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-xl">
        <button
          onClick={switchToFreeMode}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'free' 
              ? "bg-white text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={switchToRecommendMode}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'recommend' 
              ? "bg-white text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          智能推荐
        </button>
      </div>

      {/* 色轮选择器 */}
      <div className="flex flex-col items-center gap-4">
        <ColorWheel
          selectedColor={baseColor}
          onColorSelect={handleBaseColorChange}
          size={260}
        />
        
        {/* 当前选中颜色显示 */}
        <div className="flex items-center gap-3 w-full">
          <div 
            className="w-12 h-12 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: baseColor }}
          />
          <Input
            type="text"
            value={baseColor.toUpperCase()}
            onChange={(e) => {
              const value = e.target.value;
              if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                handleBaseColorChange(value);
              }
            }}
            className="font-mono text-sm tracking-wider uppercase flex-1"
            placeholder="#000000"
          />
        </div>
      </div>

      {/* 推荐模式下的配色方案选择 */}
      {mode === 'recommend' && showRecommendations && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-chart-2" />
              推荐配色方案
            </h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={refreshRecommendations}
              className="h-8 px-2"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>

          {/* 最佳推荐 */}
          {bestRecommendation && (
            <div className="p-4 bg-gradient-to-r from-primary/5 to-chart-2/5 rounded-xl border border-primary/20">
              <div className="flex items-center gap-2 mb-3">
                <Wand2 className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">最佳推荐</span>
                <span className="text-xs text-muted-foreground">
                  {bestRecommendation.name}
                </span>
              </div>
              <div className="flex gap-2">
                {bestRecommendation.colors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => addColor(color)}
                    className="w-10 h-10 rounded-lg border-2 border-white shadow-sm hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {bestRecommendation.description}
              </p>
            </div>
          )}

          {/* 所有配色方案 */}
          <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar">
            {recommendations.map((harmony) => (
              <button
                key={harmony.type}
                onClick={() => applyHarmony(harmony)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border transition-all text-left hover:shadow-md",
                  selectedHarmony === harmony.type
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
              >
                <div className="flex gap-1.5">
                  {harmony.colors.slice(0, 4).map((color, idx) => (
                    <div
                      key={idx}
                      className="w-8 h-8 rounded-lg border border-border/50"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{harmony.name}</span>
                    {selectedHarmony === harmony.type && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {harmony.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 当前颜色列表 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">当前颜色</h3>
          <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">
            {colors.length}/{maxColors}
          </span>
        </div>
        
        <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-1">
          {colors.map((color, index) => (
            <div key={index} className="flex items-center gap-2 group">
              <div className="relative flex-shrink-0">
                <Input
                  type="color"
                  value={color}
                  onChange={(e) => updateColor(index, e.target.value)}
                  className="w-10 h-10 p-1 rounded-lg cursor-pointer border-2 hover:border-primary transition-colors"
                />
              </div>
              <Input
                type="text"
                value={color.toUpperCase()}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                    updateColor(index, value);
                  }
                }}
                className="font-mono text-xs tracking-wider uppercase flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeColor(index)}
                disabled={colors.length <= 1}
                className="w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <span className="sr-only">删除</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>
          ))}
        </div>

        {mode === 'free' && colors.length < maxColors && (
          <Button
            variant="outline"
            onClick={() => addColor(baseColor)}
            disabled={colors.includes(baseColor)}
            className="w-full h-10 border-dashed"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            添加当前颜色
          </Button>
        )}
      </div>
    </div>
  );
}
