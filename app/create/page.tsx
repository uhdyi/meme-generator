'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ImageSelector from '@/components/ImageSelector';
import MemeCanvas, { TextElement, getCanvasBase64, MemeCanvasHandle } from '@/components/MemeCanvas';
import TextControls from '@/components/TextControls';
import TextElementList from '@/components/TextElementList';
import { db } from '@/lib/instant';

export default function CreatePage() {
  const router = useRouter();
  const { user } = db.useAuth();
  const [currentImage, setCurrentImage] = useState<HTMLImageElement | null>(null);
  const [textElements, setTextElements] = useState<TextElement[]>([]);
  const [selectedTextId, setSelectedTextId] = useState<number | null>(null);
  const [nextTextId, setNextTextId] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [displayScale, setDisplayScale] = useState(1);
  const canvasRef = useRef<MemeCanvasHandle>(null);
  const [isPosting, setIsPosting] = useState(false);

  // Allow access to create page even without sign-in
  // User will need to sign in to post, but can still create memes
  // useEffect(() => {
  //   if (!user) {
  //     router.push('/feed');
  //   }
  // }, [user, router]);

  const handleImageLoad = (image: HTMLImageElement) => {
    setCurrentImage(image);
  };

  const handleAddText = (text: string, fontSize: number, textColor: string, borderColor: string) => {
    if (!currentImage) {
      alert('Please select an image first');
      return;
    }

    // Use currentImage dimensions since canvas dimensions match image dimensions
    const newTextElement: TextElement = {
      id: nextTextId,
      text,
      x: currentImage.width / 2,
      y: currentImage.height / 2,
      fontSize,
      textColor,
      borderColor,
    };

    console.log('Adding text element:', newTextElement);
    setTextElements([...textElements, newTextElement]);
    setSelectedTextId(nextTextId);
    setNextTextId(nextTextId + 1);
  };

  const handleUpdateText = (id: number, updates: Partial<TextElement>) => {
    setTextElements(
      textElements.map((el) => (el.id === id ? { ...el, ...updates } : el))
    );
  };

  const handleDeleteText = (id: number) => {
    setTextElements(textElements.filter((el) => el.id !== id));
    if (selectedTextId === id) {
      setSelectedTextId(null);
    }
  };

  const handleSelectText = (id: number) => {
    setSelectedTextId(id);
  };

  const handleUpdateFontSize = (id: number, fontSize: number) => {
    handleUpdateText(id, { fontSize });
  };

  const handleUpdateTextColor = (id: number, color: string) => {
    handleUpdateText(id, { textColor: color });
  };

  const handleUpdateBorderColor = (id: number, color: string) => {
    handleUpdateText(id, { borderColor: color });
  };

  const handleDownload = () => {
    if (!currentImage || !canvasRef.current) {
      alert('Please select an image first');
      return;
    }

    const canvas = canvasRef.current.getCanvas();
    const scale = canvasRef.current.getDisplayScale();
    if (!canvas) {
      alert('Canvas not available');
      return;
    }

    const base64 = getCanvasBase64(
      canvas,
      currentImage,
      textElements,
      scale
    );

    const link = document.createElement('a');
    link.href = base64;
    link.download = 'meme.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePostMeme = async () => {
    console.log('Post Meme button clicked');
    
    if (!currentImage) {
      alert('Please select an image first');
      return;
    }

    if (!canvasRef.current) {
      alert('Canvas not available');
      return;
    }

    if (!user) {
      alert('Please sign in to post memes');
      return;
    }

    if (textElements.length === 0) {
      alert('Please add some text to your meme');
      return;
    }

    setIsPosting(true);
    try {
      console.log('Starting meme post process...');
      const canvas = canvasRef.current.getCanvas();
      const scale = canvasRef.current.getDisplayScale();
      if (!canvas) {
        throw new Error('Canvas not available');
      }

      console.log('Generating base64 image...');
      const base64 = getCanvasBase64(
        canvas,
        currentImage,
        textElements,
        scale
      );

      // Extract base64 data (remove data:image/png;base64, prefix)
      const base64Data = base64.split(',')[1];
      console.log('Base64 data length:', base64Data.length);

      // Create meme using InstantDB transaction
      // Using the same syntax as upvote button
      console.log('Creating meme in InstantDB...');
      const memeId = db.id();
      console.log('Generated meme ID:', memeId);
      console.log('User ID:', user.id);
      console.log('Base64 data preview:', base64Data.substring(0, 50) + '...');
      
      // InstantDB transaction - .update() works for both create and update
      const transaction = [
        db.tx.memes[memeId].update({
          imageData: base64Data,
          createdAt: new Date(),
          createdBy: user.id,
        }),
      ];
      
      console.log('Transaction object:', transaction);
      console.log('Executing transaction...');
      
      await db.transact(transaction);
      console.log('Transaction completed successfully');

      console.log('Meme created successfully, redirecting...');
      router.push('/feed');
    } catch (error) {
      console.error('Error posting meme:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Failed to post meme: ${errorMessage}\n\nCheck the browser console for more details.`);
    } finally {
      setIsPosting(false);
    }
  };

  const selectedTextElement = textElements.find((el) => el.id === selectedTextId) || null;

  // Show warning if not signed in, but allow them to use the page
  // They'll need to sign in to post

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {!user && (
        <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-yellow-400 text-xl">⚠️</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Sign in required to post memes.</strong> You can still create and download memes, but you'll need to sign in to post them to the feed.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold text-white mb-3 flex items-center justify-center gap-4 drop-shadow-lg">
          <span className="text-5xl">🎭</span>
          Meme Generator
        </h1>
        <p className="text-xl font-medium text-white opacity-95">Create hilarious memes in seconds</p>
      </div>

      <div className="space-y-6">
        <ImageSelector
          onImageLoad={handleImageLoad}
          selectedTemplate={selectedTemplate}
          onTemplateSelect={setSelectedTemplate}
        />

        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="px-7 py-6 bg-gray-50 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Preview</h2>
          </div>
          <div className="p-7">
            <MemeCanvas
              ref={canvasRef}
              currentImage={currentImage}
              textElements={textElements}
              selectedTextId={selectedTextId}
              onTextSelect={handleSelectText}
              onTextUpdate={setTextElements}
              onImageLoad={(scale) => {
                setDisplayScale(scale);
              }}
            />
          </div>
        </div>

        <TextControls
          onAddText={handleAddText}
          selectedTextId={selectedTextId}
          selectedTextElement={selectedTextElement}
          onUpdateText={handleUpdateText}
        />

        <TextElementList
          textElements={textElements}
          selectedTextId={selectedTextId}
          onSelectText={handleSelectText}
          onUpdateText={handleUpdateText}
          onDeleteText={handleDeleteText}
          onUpdateFontSize={handleUpdateFontSize}
          onUpdateTextColor={handleUpdateTextColor}
          onUpdateBorderColor={handleUpdateBorderColor}
        />

        <div className="text-center py-8">
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleDownload}
              disabled={!currentImage}
              className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-xl hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Download Meme
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('=== Post Meme Button Clicked ===');
                console.log('Current state:', {
                  hasImage: !!currentImage,
                  textElementsCount: textElements.length,
                  isPosting,
                  hasUser: !!user,
                  userId: user?.id,
                });
                
                // Check if button should be disabled
                if (!currentImage) {
                  alert('Please select an image first');
                  return;
                }
                if (textElements.length === 0) {
                  alert('Please add some text to your meme');
                  return;
                }
                if (!user) {
                  alert('Please sign in to post memes');
                  return;
                }
                
                handlePostMeme();
              }}
              disabled={isPosting}
              className={`px-8 py-3 font-semibold rounded-xl transition-all shadow-md ${
                !currentImage || textElements.length === 0 || !user
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : isPosting
                  ? 'bg-gray-500 text-white cursor-wait'
                  : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 hover:shadow-lg hover:-translate-y-0.5'
              }`}
              title={
                !currentImage
                  ? 'Please select an image first'
                  : textElements.length === 0
                  ? 'Please add some text to your meme'
                  : !user
                  ? 'Please sign in to post memes'
                  : isPosting
                  ? 'Posting...'
                  : 'Post your meme to the feed'
              }
            >
              {isPosting ? 'Posting...' : 'Post Meme'}
            </button>
            {(!currentImage || textElements.length === 0 || !user) && (
              <div className="text-sm text-gray-500 mt-2 space-y-1">
                {!user && <p className="text-orange-600 font-medium">⚠️ Sign in to post memes</p>}
                {!currentImage && <p>📷 Select an image to enable posting</p>}
                {currentImage && textElements.length === 0 && (
                  <p>✏️ Add text to your meme to enable posting</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

