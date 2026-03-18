'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
  size?: number;
  className?: string;
}

export const ColorWheel: React.FC<ColorWheelProps> = ({
  selectedColor,
  onColorSelect,
  size = 300,
  className
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // 将十六进制颜色转换为HSL
  const hexToHsl = useCallback((hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return { h: 0, s: 0, l: 0 };

    const r = parseInt(result[1], 16) / 255;
    const g = parseInt(result[2], 16) / 255;
    const b = parseInt(result[3], 16) / 255;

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

    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }, []);

  // 将HSL转换为十六进制颜色
  const hslToHex = useCallback((h: number, s: number, l: number) => {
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
  }, []);

  // 绘制色轮
  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 5;

    // 创建色相环
    for (let angle = 0; angle < 360; angle += 1) {
      const radians = (angle * Math.PI) / 180;
      const x = centerX + radius * Math.cos(radians);
      const y = centerY + radius * Math.sin(radians);
      
      const gradient = ctx.createLinearGradient(centerX, centerY, x, y);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, hslToHex(angle, 100, 50));
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.arc(centerX, centerY, radius, radians, radians + 0.02);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 添加白色圆心
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // 添加黑色边框
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制选中点
    const hsl = hexToHsl(selectedColor);
    const selectedRadians = (hsl.h * Math.PI) / 180;
    const selectedRadius = radius * (1 - hsl.l / 200);
    const selectedX = centerX + selectedRadius * Math.cos(selectedRadians);
    const selectedY = centerY + selectedRadius * Math.sin(selectedRadians);

    ctx.beginPath();
    ctx.arc(selectedX, selectedY, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = selectedColor;
    ctx.fill();
  }, [selectedColor, hexToHsl, hslToHex]);

  // 获取点击位置的颜色
  const getColorAtPosition = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return '#ffffff';

    const ctx = canvas.getContext('2d');
    if (!ctx) return '#ffffff';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = Math.min(centerX, centerY) - 5;
    const minRadius = maxRadius * 0.5;

    // 检查点击是否在色轮内
    if (distance > maxRadius || distance < minRadius) {
      return '#ffffff';
    }

    // 计算色相和亮度
    const angle = Math.atan2(dy, dx);
    let h = (angle * 180) / Math.PI;
    if (h < 0) h += 360;

    const l = 50 - ((distance - minRadius) / (maxRadius - minRadius)) * 50;

    return hslToHex(h, 100, l);
  }, [hslToHex]);

  // 处理鼠标点击事件
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const color = getColorAtPosition(x, y);
    onColorSelect(color);
    setIsDragging(true);
  }, [getColorAtPosition, onColorSelect]);

  // 处理鼠标移动事件
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const color = getColorAtPosition(x, y);
    onColorSelect(color);
  }, [isDragging, getColorAtPosition, onColorSelect]);

  // 处理鼠标释放事件
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // 处理触摸事件
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const color = getColorAtPosition(x, y);
    onColorSelect(color);
    setIsDragging(true);
  }, [getColorAtPosition, onColorSelect]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    e.preventDefault();

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const color = getColorAtPosition(x, y);
    onColorSelect(color);
  }, [isDragging, getColorAtPosition, onColorSelect]);

  // 初始化和重绘
  useEffect(() => {
    drawColorWheel();

    const handleResize = () => {
      drawColorWheel();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawColorWheel]);

  return (
    <div
      ref={containerRef}
      className={cn('relative flex items-center justify-center', className)}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        className="cursor-crosshair rounded-full shadow-lg"
      />
      {/* 显示当前选中的颜色 */}
      <div
        className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 w-16 h-16 rounded-full border-4 border-white shadow-lg"
        style={{ backgroundColor: selectedColor }}
      />
    </div>
  );
};
