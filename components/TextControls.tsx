'use client';

import { useState, useEffect } from 'react';
import { TextElement } from './MemeCanvas';

interface TextControlsProps {
  onAddText: (text: string, fontSize: number, textColor: string, borderColor: string) => void;
  selectedTextId: number | null;
  selectedTextElement: TextElement | null;
  onUpdateText: (id: number, updates: Partial<TextElement>) => void;
}

export default function TextControls({
  onAddText,
  selectedTextId,
  selectedTextElement,
  onUpdateText,
}: TextControlsProps) {
  const [textInput, setTextInput] = useState('');
  const [fontSize, setFontSize] = useState(40);
  const [textColor, setTextColor] = useState('#ffffff');
  const [borderColor, setBorderColor] = useState('#000000');

  useEffect(() => {
    if (selectedTextElement) {
      setFontSize(selectedTextElement.fontSize);
      setTextColor(selectedTextElement.textColor);
      setBorderColor(selectedTextElement.borderColor);
    }
  }, [selectedTextElement]);

  const handleAddText = () => {
    const text = textInput.trim();
    if (!text) {
      alert('Please enter some text');
      return;
    }
    onAddText(text, fontSize, textColor, borderColor);
    setTextInput('');
  };

  const handleFontSizeChange = (value: number) => {
    setFontSize(value);
    if (selectedTextId !== null && selectedTextElement) {
      onUpdateText(selectedTextId, { fontSize: value });
    }
  };

  const handleTextColorChange = (value: string) => {
    setTextColor(value);
    if (selectedTextId !== null && selectedTextElement) {
      onUpdateText(selectedTextId, { textColor: value });
    }
  };

  const handleBorderColorChange = (value: string) => {
    setBorderColor(value);
    if (selectedTextId !== null && selectedTextElement) {
      onUpdateText(selectedTextId, { borderColor: value });
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md mb-6 overflow-hidden">
      <div className="px-7 py-6 bg-gray-50 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">Add Text</h2>
      </div>
      <div className="p-7">
        <div className="flex flex-col gap-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddText();
                }
              }}
              placeholder="Type your meme text here..."
              className="flex-1 px-4 py-3.5 text-base font-inherit border-2 border-gray-300 rounded-xl bg-white text-gray-900 transition-all focus:outline-none focus:border-orange-500 focus:ring-3 focus:ring-orange-100 placeholder:text-gray-400"
            />
            <button
              onClick={handleAddText}
              className="px-6 py-3.5 bg-orange-500 text-white font-semibold rounded-xl cursor-pointer transition-all inline-flex items-center justify-center gap-2 text-center whitespace-nowrap hover:bg-orange-600 hover:shadow-md hover:-translate-y-0.5 active:scale-98"
            >
              <span>Add Text</span>
            </button>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <label className="flex justify-between items-center font-semibold text-sm text-gray-700">
                Font Size
                <span className="font-bold text-orange-500 text-base">{fontSize}px</span>
              </label>
              <input
                type="range"
                min="20"
                max="100"
                value={fontSize}
                onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
                className="w-full h-2 rounded bg-gray-200 outline-none cursor-pointer appearance-none slider"
              />
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5">
            <div className="flex flex-col gap-2.5">
              <label className="font-semibold text-sm text-gray-700">Text Color</label>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border-2 border-gray-300 transition-all focus-within:border-orange-500 focus-within:ring-3 focus-within:ring-orange-100">
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => handleTextColorChange(e.target.value)}
                  className="w-12 h-12 border-2 border-gray-300 rounded-xl cursor-pointer p-0.5 bg-none transition-all hover:scale-105 hover:shadow-sm"
                />
                <span className="font-mono text-sm font-semibold text-gray-700 bg-white px-2.5 py-1.5 rounded-md min-w-[80px] text-center">
                  {textColor.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <label className="font-semibold text-sm text-gray-700">Border Color</label>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border-2 border-gray-300 transition-all focus-within:border-orange-500 focus-within:ring-3 focus-within:ring-orange-100">
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => handleBorderColorChange(e.target.value)}
                  className="w-12 h-12 border-2 border-gray-300 rounded-xl cursor-pointer p-0.5 bg-none transition-all hover:scale-105 hover:shadow-sm"
                />
                <span className="font-mono text-sm font-semibold text-gray-700 bg-white px-2.5 py-1.5 rounded-md min-w-[80px] text-center">
                  {borderColor.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

