'use client';

import { TextElement } from './MemeCanvas';

interface TextElementListProps {
  textElements: TextElement[];
  selectedTextId: number | null;
  onSelectText: (id: number) => void;
  onUpdateText: (id: number, updates: Partial<TextElement>) => void;
  onDeleteText: (id: number) => void;
  onUpdateFontSize: (id: number, fontSize: number) => void;
  onUpdateTextColor: (id: number, color: string) => void;
  onUpdateBorderColor: (id: number, color: string) => void;
}

export default function TextElementList({
  textElements,
  selectedTextId,
  onSelectText,
  onUpdateText,
  onDeleteText,
  onUpdateFontSize,
  onUpdateTextColor,
  onUpdateBorderColor,
}: TextElementListProps) {
  if (textElements.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md mb-6 overflow-hidden">
        <div className="px-7 py-6 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Text Elements</h2>
          <span className="text-sm font-medium text-gray-500 bg-gray-200 px-3 py-1.5 rounded-full">
            0 elements
          </span>
        </div>
        <div className="p-7">
          <div className="text-center py-15 px-5 text-gray-500">
            <span className="text-5xl block mb-4 opacity-50">✏️</span>
            <p className="text-base font-medium">No text elements yet. Add some text to get started!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md mb-6 overflow-hidden">
      <div className="px-7 py-6 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Text Elements</h2>
        <span className="text-sm font-medium text-gray-500 bg-gray-200 px-3 py-1.5 rounded-full">
          {textElements.length === 1 ? '1 element' : `${textElements.length} elements`}
        </span>
      </div>
      <div className="p-7">
        <ul className="flex flex-col gap-3 list-none">
          {textElements.map((textElement) => (
            <li
              key={textElement.id}
              className={`bg-gray-50 p-5 rounded-xl border-2 flex flex-col gap-4 transition-all ${
                textElement.id === selectedTextId
                  ? 'border-orange-500 bg-orange-50 shadow-sm ring-3 ring-orange-100'
                  : 'border-gray-300 hover:border-orange-300 hover:shadow-sm'
              }`}
            >
              <div className="flex flex-col gap-2">
                <span className="font-bold text-lg text-gray-900">{textElement.text}</span>
                <span className="text-sm text-gray-500">
                  Size: {textElement.fontSize}px | Position: ({Math.round(textElement.x)}, {Math.round(textElement.y)})
                </span>
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2.5 flex-1 min-w-[150px]">
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={textElement.fontSize}
                    onChange={(e) => onUpdateFontSize(textElement.id, parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="min-w-[45px] text-center font-bold text-orange-500 text-sm">
                    {textElement.fontSize}
                  </span>
                </div>

                <div className="flex gap-3 items-center">
                  <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-300">
                    <label className="text-xs text-gray-700 font-medium whitespace-nowrap">Text:</label>
                    <input
                      type="color"
                      value={textElement.textColor || '#ffffff'}
                      onChange={(e) => onUpdateTextColor(textElement.id, e.target.value)}
                      className="w-9 h-9 border-2 border-gray-300 rounded-md cursor-pointer p-0.5 bg-none transition-all hover:scale-110"
                    />
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-300">
                    <label className="text-xs text-gray-700 font-medium whitespace-nowrap">Border:</label>
                    <input
                      type="color"
                      value={textElement.borderColor || '#000000'}
                      onChange={(e) => onUpdateBorderColor(textElement.id, e.target.value)}
                      className="w-9 h-9 border-2 border-gray-300 rounded-md cursor-pointer p-0.5 bg-none transition-all hover:scale-110"
                    />
                  </div>
                </div>

                <button
                  onClick={() => onSelectText(textElement.id)}
                  className="px-4 py-2 bg-orange-500 text-white font-semibold rounded-xl cursor-pointer transition-all text-sm hover:bg-orange-600 hover:shadow-md hover:-translate-y-0.5 active:scale-98"
                >
                  Select
                </button>

                <button
                  onClick={() => onDeleteText(textElement.id)}
                  className="px-4 py-2 bg-red-500 text-white font-semibold rounded-xl cursor-pointer transition-all text-sm hover:bg-red-600 hover:shadow-md hover:-translate-y-0.5 active:scale-98"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

