'use client';

import { useState } from 'react';

interface Template {
  name: string;
  url: string;
  isLocal: boolean;
}

const templateImages: Template[] = [
  {
    name: 'Mike Bailey',
    url: '/assets/mike-bailey.gif',
    isLocal: true,
  },
  {
    name: 'Nawao',
    url: '/assets/nawao.gif',
    isLocal: true,
  },
  {
    name: 'Photo Template',
    url: '/assets/IMG_20240314_09202839.jpg',
    isLocal: true,
  },
  {
    name: 'Drake Pointing',
    url: 'https://i.imgflip.com/30b1gx.jpg',
    isLocal: false,
  },
  {
    name: 'Distracted Boyfriend',
    url: 'https://i.imgflip.com/1ur9b0.jpg',
    isLocal: false,
  },
  {
    name: 'Woman Yelling at Cat',
    url: 'https://i.imgflip.com/345v97.jpg',
    isLocal: false,
  },
  {
    name: 'Change My Mind',
    url: 'https://i.imgflip.com/24y43o.jpg',
    isLocal: false,
  },
  {
    name: 'Expanding Brain',
    url: 'https://i.imgflip.com/1jhl9t.jpg',
    isLocal: false,
  },
  {
    name: 'Mocking Spongebob',
    url: 'https://i.imgflip.com/1otk96.jpg',
    isLocal: false,
  },
];

interface ImageSelectorProps {
  onImageLoad: (image: HTMLImageElement) => void;
  selectedTemplate: string | null;
  onTemplateSelect: (url: string) => void;
}

export default function ImageSelector({
  onImageLoad,
  selectedTemplate,
  onTemplateSelect,
}: ImageSelectorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        onImageLoad(img);
        setSelectedIndex(null);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleTemplateClick = (template: Template, index: number) => {
    const img = new Image();
    if (!template.isLocal) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      onImageLoad(img);
      setSelectedIndex(index);
      onTemplateSelect(template.url);
    };
    img.onerror = () => {
      alert('Failed to load template image. Please try another template or upload your own image.');
    };
    img.src = template.url;
  };

  return (
    <div className="bg-white rounded-2xl shadow-md mb-6 overflow-hidden">
      <div className="px-7 py-6 bg-gray-50 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">Select Image</h2>
      </div>
      <div className="p-7">
        <div className="mb-8">
          <label
            htmlFor="image-upload"
            className="flex flex-col items-center justify-center p-12 bg-gray-50 border-3 border-dashed border-gray-300 rounded-2xl cursor-pointer transition-all hover:bg-gray-100 hover:border-orange-500 hover:-translate-y-0.5 text-center"
          >
            <span className="text-5xl mb-3 block">📁</span>
            <span className="text-lg font-semibold text-gray-900 mb-1">Upload Your Image</span>
            <span className="text-sm text-gray-500">or choose a template below</span>
          </label>
          <input
            type="file"
            id="image-upload"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-5">Popular Templates</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
            {templateImages.map((template, index) => (
              <div
                key={index}
                onClick={() => handleTemplateClick(template, index)}
                className={`relative cursor-pointer rounded-xl overflow-hidden border-3 transition-all aspect-square bg-gray-50 shadow-sm ${
                  selectedIndex === index
                    ? 'border-orange-500 shadow-md ring-3 ring-orange-200'
                    : 'border-transparent hover:-translate-y-1 hover:scale-105 hover:border-orange-500 hover:shadow-md'
                }`}
              >
                <img
                  src={template.url}
                  alt={template.name}
                  loading="lazy"
                  className="w-full h-full object-cover block"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

