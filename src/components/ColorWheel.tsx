'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { hexToHsl, hslToHex, normalizeHue } from '@/lib/colorTheory';

interface ColorWheelProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
  size?: number;
  className?: string;
}

export function ColorWheel({ 
  selectedColor, 
  onColorSelect, 
  size = 280,
  className 
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [markerPosition, setMarkerPosition] = useState({ x: 0, y: 0 });
  
  const center = size / 2;
  const radius = (size - 40) / 2;
  const innerRadius = radius * 0.6;

  // 绘制色轮
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制外圈色轮
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 90) * Math.PI / 180;
      const endAngle = (angle - 89) * Math.PI / 180;
      
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      
      const hue = angle;
      ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
      ctx.fill();
    }

    // 绘制内圈饱和度/亮度渐变
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, innerRadius);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.beginPath();
    ctx.arc(center, center, innerRadius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // 绘制中心灰色到透明的渐变（亮度调整）
    const brightnessGradient = ctx.createRadialGradient(center, center, 0, center, center, innerRadius);
    brightnessGradient.addColorStop(0, 'rgba(128, 128, 128, 0.3)');
    brightnessGradient.addColorStop(1, 'rgba(128, 128, 128, 0)');
    
    ctx.beginPath();
    ctx.arc(center, center, innerRadius, 0, Math.PI * 2);
    ctx.fillStyle = brightnessGradient;
    ctx.fill();

    // 绘制边框
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(center, center, innerRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.stroke();
  }, [center, radius, innerRadius, size]);

  // 根据颜色更新标记位置
  const updateMarkerFromColor = useCallback((color: string) => {
    const hsl = hexToHsl(color);
    const angle = (hsl.h - 90) * Math.PI / 180;
    const distance = (hsl.s / 100) * (radius - innerRadius) + innerRadius;
    
    setMarkerPosition({
      x: center + distance * Math.cos(angle),
      y: center + distance * Math.sin(angle)
    });
  }, [center, radius, innerRadius]);

  // 从位置获取颜色
  const getColorFromPosition = useCallback((x: number, y: number): string => {
    const dx = x - center;
    const dy = y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);
    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    angle = normalizeHue(angle);

    // 计算饱和度 (基于距离)
    let saturation = 100;
    if (distance < innerRadius) {
      saturation = Math.round((distance / innerRadius) * 100);
    }

    // 获取当前选中颜色的亮度
    const currentHsl = hexToHsl(selectedColor);

    return hslToHex({
      h: Math.round(angle),
      s: Math.max(20, saturation),
      l: currentHsl.l
    });
  }, [center, innerRadius, selectedColor]);

  // 处理鼠标/触摸事件
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const dx = x - center;
    const dy = y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 限制在色轮范围内
    if (distance <= radius) {
      const color = getColorFromPosition(x, y);
      onColorSelect(color);
      updateMarkerFromColor(color);
    }
  }, [center, radius, getColorFromPosition, onColorSelect, updateMarkerFromColor]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleInteraction(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      handleInteraction(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // 初始化
  useEffect(() => {
    drawWheel();
    updateMarkerFromColor(selectedColor);
  }, [drawWheel, selectedColor, updateMarkerFromColor]);

  return (
    <div className={cn("relative inline-block", className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="cursor-crosshair rounded-full"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
      {/* 选中颜色标记 */}
      <div
        className="absolute w-6 h-6 border-3 border-white rounded-full shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
        style={{
          left: markerPosition.x,
          top: markerPosition.y,
          backgroundColor: selectedColor,
          boxShadow: `0 0 0 2px ${selectedColor}, 0 4px 12px rgba(0,0,0,0.3)`
        }}
      />
      {/* 中心点 */}
      <div 
        className="absolute w-2 h-2 bg-white rounded-full shadow-md pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
        style={{ left: center, top: center }}
      />
    </div>
  );
}
