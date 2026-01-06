'use client';

import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

export interface TextElement {
  id: number;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  textColor: string;
  borderColor: string;
}

interface MemeCanvasProps {
  currentImage: HTMLImageElement | null;
  textElements: TextElement[];
  selectedTextId: number | null;
  onTextSelect: (id: number | null) => void;
  onTextUpdate: (elements: TextElement[]) => void;
  onImageLoad?: (scale: number) => void;
}

export interface MemeCanvasHandle {
  getCanvas: () => HTMLCanvasElement | null;
  getDisplayScale: () => number;
}

const MemeCanvas = forwardRef<MemeCanvasHandle, MemeCanvasProps>(function MemeCanvas(
  {
    currentImage,
    textElements,
    selectedTextId,
    onTextSelect,
    onTextUpdate,
    onImageLoad,
  },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [displayScale, setDisplayScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!currentImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match image
    canvas.width = currentImage.width;
    canvas.height = currentImage.height;

    // Limit max dimensions for display
    const maxWidth = 800;
    const maxHeight = 600;

    let displayWidth, displayHeight;
    if (canvas.width > maxWidth || canvas.height > maxHeight) {
      const ratio = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);
      displayWidth = canvas.width * ratio;
      displayHeight = canvas.height * ratio;
      canvas.style.width = displayWidth + 'px';
      canvas.style.height = displayHeight + 'px';
    } else {
      displayWidth = canvas.width;
      displayHeight = canvas.height;
      canvas.style.width = displayWidth + 'px';
      canvas.style.height = displayHeight + 'px';
    }

    // Calculate display scale factor
    const scale = canvas.width / displayWidth;
    setDisplayScale(scale);
    if (onImageLoad) onImageLoad(scale);
  }, [currentImage, onImageLoad]);

  useEffect(() => {
    if (!currentImage || !canvasRef.current) {
      console.log('Canvas render skipped - no image or canvas ref');
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('Canvas render skipped - no context');
      return;
    }

    console.log('Rendering canvas with', textElements.length, 'text elements');
    console.log('Canvas dimensions:', canvas.width, 'x', canvas.height);
    console.log('Display scale:', displayScale);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);

    // Draw all text elements
    textElements.forEach((textElement, index) => {
      const fontSize = textElement.fontSize * displayScale;
      console.log(`Drawing text ${index}:`, textElement.text, 'at', textElement.x, textElement.y, 'fontSize:', fontSize);

      ctx.font = `bold ${fontSize}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = textElement.textColor || '#ffffff';
      ctx.strokeStyle = textElement.borderColor || '#000000';
      ctx.lineWidth = Math.max(3, fontSize * 0.08);
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;

      ctx.strokeText(textElement.text, textElement.x, textElement.y);
      ctx.fillText(textElement.text, textElement.x, textElement.y);
    });
  }, [currentImage, textElements, displayScale]);

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const isPointInText = (x: number, y: number, textElement: TextElement, ctx: CanvasRenderingContext2D) => {
    const fontSize = textElement.fontSize * displayScale;

    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const metrics = ctx.measureText(textElement.text);
    const textWidth = metrics.width;
    const textHeight = fontSize;

    const textX = textElement.x;
    const textY = textElement.y;

    return (
      x >= textX - textWidth / 2 - 10 * displayScale &&
      x <= textX + textWidth / 2 + 10 * displayScale &&
      y >= textY - textHeight / 2 - 10 * displayScale &&
      y <= textY + textHeight / 2 + 10 * displayScale
    );
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!currentImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCanvasCoordinates(e);

    // Check if clicking on a text element
    for (let i = textElements.length - 1; i >= 0; i--) {
      const textElement = textElements[i];
      if (isPointInText(coords.x, coords.y, textElement, ctx)) {
        onTextSelect(textElement.id);
        setIsDragging(true);
        setDragOffset({
          x: coords.x - textElement.x,
          y: coords.y - textElement.y,
        });
        break;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || selectedTextId === null || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const coords = getCanvasCoordinates(e);

    const updatedElements = textElements.map((textElement) => {
      if (textElement.id === selectedTextId) {
        let newX = coords.x - dragOffset.x;
        let newY = coords.y - dragOffset.y;

        // Keep text within canvas bounds
        newX = Math.max(0, Math.min(canvas.width, newX));
        newY = Math.max(0, Math.min(canvas.height, newY));

        return { ...textElement, x: newX, y: newY };
      }
      return textElement;
    });

    onTextUpdate(updatedElements);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    handleMouseDown(mouseEvent as any);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    handleMouseMove(mouseEvent as any);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    handleMouseUp();
  };

  const getCanvasAsBase64 = (): string | null => {
    if (!currentImage || !canvasRef.current) return null;

    const canvas = canvasRef.current;
    const downloadCanvas = document.createElement('canvas');
    downloadCanvas.width = canvas.width;
    downloadCanvas.height = canvas.height;
    const downloadCtx = downloadCanvas.getContext('2d');
    if (!downloadCtx) return null;

    // Draw image
    downloadCtx.drawImage(currentImage, 0, 0, downloadCanvas.width, downloadCanvas.height);

    // Draw all text elements at full resolution
    textElements.forEach((textElement) => {
      const fontSize = textElement.fontSize * displayScale;

      downloadCtx.font = `bold ${fontSize}px Arial, sans-serif`;
      downloadCtx.textAlign = 'center';
      downloadCtx.textBaseline = 'middle';

      downloadCtx.fillStyle = textElement.textColor || '#ffffff';
      downloadCtx.strokeStyle = textElement.borderColor || '#000000';
      downloadCtx.lineWidth = Math.max(3, fontSize * 0.08);
      downloadCtx.lineJoin = 'round';
      downloadCtx.miterLimit = 2;

      downloadCtx.strokeText(textElement.text, textElement.x, textElement.y);
      downloadCtx.fillText(textElement.text, textElement.x, textElement.y);
    });

    return downloadCanvas.toDataURL('image/png');
  };

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    getDisplayScale: () => displayScale,
  }));

  return (
    <div className="relative flex justify-center items-center bg-gray-100 rounded-xl p-8 min-h-[400px]">
      {!currentImage && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-gray-400">
            <span className="text-6xl block mb-4">🖼️</span>
            <p className="text-lg font-medium">Select an image or template to get started</p>
          </div>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="max-w-full h-auto cursor-crosshair rounded-lg shadow-lg bg-white"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
    </div>
  );
});

export default MemeCanvas;

// Export helper function to get base64 from canvas
export const getCanvasBase64 = (canvas: HTMLCanvasElement, image: HTMLImageElement, textElements: TextElement[], displayScale: number): string => {
  const downloadCanvas = document.createElement('canvas');
  downloadCanvas.width = canvas.width;
  downloadCanvas.height = canvas.height;
  const downloadCtx = downloadCanvas.getContext('2d');
  if (!downloadCtx) return '';

  downloadCtx.drawImage(image, 0, 0, downloadCanvas.width, downloadCanvas.height);

  textElements.forEach((textElement) => {
    const fontSize = textElement.fontSize * displayScale;

    downloadCtx.font = `bold ${fontSize}px Arial, sans-serif`;
    downloadCtx.textAlign = 'center';
    downloadCtx.textBaseline = 'middle';

    downloadCtx.fillStyle = textElement.textColor || '#ffffff';
    downloadCtx.strokeStyle = textElement.borderColor || '#000000';
    downloadCtx.lineWidth = Math.max(3, fontSize * 0.08);
    downloadCtx.lineJoin = 'round';
    downloadCtx.miterLimit = 2;

    downloadCtx.strokeText(textElement.text, textElement.x, textElement.y);
    downloadCtx.fillText(textElement.text, textElement.x, textElement.y);
  });

  return downloadCanvas.toDataURL('image/png');
};

