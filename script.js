// State management
let currentImage = null;
let textElements = [];
let selectedTextId = null;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let nextTextId = 0;
let displayScale = 1; // Scale factor for canvas display size

// Canvas setup
const canvas = document.getElementById('meme-canvas');
const ctx = canvas.getContext('2d');

// DOM elements
const imageUpload = document.getElementById('image-upload');
const templateGallery = document.getElementById('template-gallery');
const textInput = document.getElementById('text-input');
const fontSizeInput = document.getElementById('font-size');
const fontSizeValue = document.getElementById('font-size-value');
const textColorInput = document.getElementById('text-color');
const borderColorInput = document.getElementById('border-color');
const addTextBtn = document.getElementById('add-text-btn');
const textList = document.getElementById('text-list');
const downloadBtn = document.getElementById('download-btn');
const canvasPlaceholder = document.getElementById('canvas-placeholder');
const elementCount = document.getElementById('element-count');

// Template library - includes local assets and online templates
const templateImages = [
    {
        name: 'Mike Bailey',
        url: 'assets/mike-bailey.gif',
        isLocal: true
    },
    {
        name: 'Nawao',
        url: 'assets/nawao.gif',
        isLocal: true
    },
    {
        name: 'Photo Template',
        url: 'assets/IMG_20240314_09202839.jpg',
        isLocal: true
    },
    {
        name: 'Drake Pointing',
        url: 'https://i.imgflip.com/30b1gx.jpg',
        isLocal: false
    },
    {
        name: 'Distracted Boyfriend',
        url: 'https://i.imgflip.com/1ur9b0.jpg',
        isLocal: false
    },
    {
        name: 'Woman Yelling at Cat',
        url: 'https://i.imgflip.com/345v97.jpg',
        isLocal: false
    },
    {
        name: 'Change My Mind',
        url: 'https://i.imgflip.com/24y43o.jpg',
        isLocal: false
    },
    {
        name: 'Expanding Brain',
        url: 'https://i.imgflip.com/1jhl9t.jpg',
        isLocal: false
    },
    {
        name: 'Mocking Spongebob',
        url: 'https://i.imgflip.com/1otk96.jpg',
        isLocal: false
    }
];

// Initialize template gallery
function initTemplateGallery() {
    templateGallery.innerHTML = '';
    templateImages.forEach((template, index) => {
        const templateItem = document.createElement('div');
        templateItem.className = 'template-item';
        templateItem.dataset.index = index;
        
        const img = document.createElement('img');
        img.src = template.url;
        img.alt = template.name;
        img.loading = 'lazy';
        
        templateItem.appendChild(img);
        templateItem.addEventListener('click', function() {
            loadTemplateImage(template.url, this);
        });
        
        templateGallery.appendChild(templateItem);
    });
}

// Load image from template
function loadTemplateImage(url, element) {
    const img = new Image();
    // Only set crossOrigin for external URLs
    const template = templateImages.find(t => t.url === url);
    if (template && !template.isLocal) {
        img.crossOrigin = 'anonymous';
    }
    img.onload = function() {
        currentImage = img;
        setupCanvas();
        renderCanvas();
        // Update template selection visual
        document.querySelectorAll('.template-item').forEach(item => {
            item.classList.remove('selected');
        });
        if (element) {
            element.classList.add('selected');
        }
        // Clear file input when template is selected
        if (imageUpload) {
            imageUpload.value = '';
        }
    };
    img.onerror = function() {
        alert('Failed to load template image. Please try another template or upload your own image.');
    };
    img.src = url;
}

// Handle file upload
imageUpload.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                currentImage = img;
                setupCanvas();
                renderCanvas();
                // Clear template selection when uploading own image
                document.querySelectorAll('.template-item').forEach(item => {
                    item.classList.remove('selected');
                });
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// Setup canvas dimensions based on image
function setupCanvas() {
    if (!currentImage) return;
    
    // Hide placeholder
    if (canvasPlaceholder) {
        canvasPlaceholder.classList.add('hidden');
    }
    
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
    displayScale = canvas.width / displayWidth;
}

// Render canvas with image and text
function renderCanvas() {
    if (!currentImage) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw image
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
    
    // Draw all text elements
    textElements.forEach(textElement => {
        // Scale font size from display pixels to canvas pixels
        const fontSize = textElement.fontSize * displayScale;
        
        ctx.font = `bold ${fontSize}px Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Custom text and border colors
        ctx.fillStyle = textElement.textColor || '#ffffff';
        ctx.strokeStyle = textElement.borderColor || '#000000';
        ctx.lineWidth = Math.max(3, fontSize * 0.08); // Scale stroke with font size
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        
        // Text coordinates are already in canvas pixels, no scaling needed
        ctx.strokeText(textElement.text, textElement.x, textElement.y);
        ctx.fillText(textElement.text, textElement.x, textElement.y);
    });
    
    updateTextList();
}

// Get canvas coordinates from mouse coordinates
function getCanvasCoordinates(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

// Check if point is within text bounds
function isPointInText(x, y, textElement) {
    // Scale font size from display pixels to canvas pixels
    const fontSize = textElement.fontSize * displayScale;
    
    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const metrics = ctx.measureText(textElement.text);
    const textWidth = metrics.width;
    const textHeight = fontSize;
    
    // Text coordinates are already in canvas pixels
    const textX = textElement.x;
    const textY = textElement.y;
    
    return x >= textX - textWidth / 2 - 10 * displayScale &&
           x <= textX + textWidth / 2 + 10 * displayScale &&
           y >= textY - textHeight / 2 - 10 * displayScale &&
           y <= textY + textHeight / 2 + 10 * displayScale;
}

// Canvas mouse events for dragging
canvas.addEventListener('mousedown', function(e) {
    if (!currentImage) return;
    
    const coords = getCanvasCoordinates(e);
    
    // Check if clicking on a text element
    for (let i = textElements.length - 1; i >= 0; i--) {
        const textElement = textElements[i];
        if (isPointInText(coords.x, coords.y, textElement)) {
            selectedTextId = textElement.id;
            isDragging = true;
            
            // Calculate offset between click position and text position (both in canvas coordinates)
            dragOffset.x = coords.x - textElement.x;
            dragOffset.y = coords.y - textElement.y;
            
            updateTextList();
            renderCanvas();
            break;
        }
    }
});

canvas.addEventListener('mousemove', function(e) {
    if (isDragging && selectedTextId !== null) {
        const coords = getCanvasCoordinates(e);
        
        const textElement = textElements.find(te => te.id === selectedTextId);
        if (textElement) {
            textElement.x = coords.x - dragOffset.x;
            textElement.y = coords.y - dragOffset.y;
            
            // Keep text within canvas bounds
            textElement.x = Math.max(0, Math.min(canvas.width, textElement.x));
            textElement.y = Math.max(0, Math.min(canvas.height, textElement.y));
            
            renderCanvas();
        }
    }
});

canvas.addEventListener('mouseup', function() {
    isDragging = false;
});

canvas.addEventListener('mouseleave', function() {
    isDragging = false;
});

// Touch events for mobile
canvas.addEventListener('touchstart', function(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener('touchmove', function(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener('touchend', function(e) {
    e.preventDefault();
    const mouseEvent = new MouseEvent('mouseup', {});
    canvas.dispatchEvent(mouseEvent);
});

// Add text functionality
addTextBtn.addEventListener('click', function() {
    const text = textInput.value.trim();
    if (!text) {
        alert('Please enter some text');
        return;
    }
    
    if (!currentImage) {
        alert('Please select an image first');
        return;
    }
    
    const textElement = {
        id: nextTextId++,
        text: text,
        x: canvas.width / 2,
        y: canvas.height / 2,
        fontSize: parseInt(fontSizeInput.value),
        textColor: textColorInput.value,
        borderColor: borderColorInput.value
    };
    
    textElements.push(textElement);
    selectedTextId = textElement.id;
    textInput.value = '';
    renderCanvas();
});

// Font size slider update
fontSizeInput.addEventListener('input', function() {
    fontSizeValue.textContent = this.value + 'px';
    
    // Update selected text element font size if one is selected
    if (selectedTextId !== null) {
        const textElement = textElements.find(te => te.id === selectedTextId);
        if (textElement) {
            textElement.fontSize = parseInt(this.value);
            renderCanvas();
        }
    }
});

// Text color update
textColorInput.addEventListener('input', function() {
    // Update color value display
    const colorValueSpan = textColorInput.parentElement.querySelector('.color-value');
    if (colorValueSpan) {
        colorValueSpan.textContent = this.value.toUpperCase();
    }
    
    // Update selected text element color if one is selected
    if (selectedTextId !== null) {
        const textElement = textElements.find(te => te.id === selectedTextId);
        if (textElement) {
            textElement.textColor = this.value;
            renderCanvas();
        }
    }
});

// Border color update
borderColorInput.addEventListener('input', function() {
    // Update color value display
    const colorValueSpan = borderColorInput.parentElement.querySelector('.color-value');
    if (colorValueSpan) {
        colorValueSpan.textContent = this.value.toUpperCase();
    }
    
    // Update selected text element border color if one is selected
    if (selectedTextId !== null) {
        const textElement = textElements.find(te => te.id === selectedTextId);
        if (textElement) {
            textElement.borderColor = this.value;
            renderCanvas();
        }
    }
});

// Update text list UI
function updateTextList() {
    // Update element count
    if (elementCount) {
        const count = textElements.length;
        elementCount.textContent = count === 1 ? '1 element' : `${count} elements`;
    }
    
    textList.innerHTML = '';
    
    // Show empty state if no elements
    if (textElements.length === 0) {
        const emptyState = document.createElement('li');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <span class="empty-icon">✏️</span>
            <p class="empty-text">No text elements yet. Add some text to get started!</p>
        `;
        textList.appendChild(emptyState);
        return;
    }
    
    textElements.forEach(textElement => {
        const li = document.createElement('li');
        li.className = 'text-item';
        if (textElement.id === selectedTextId) {
            li.classList.add('selected');
        }
        
        const content = document.createElement('div');
        content.className = 'text-item-content';
        
        const textSpan = document.createElement('span');
        textSpan.className = 'text-item-text';
        textSpan.textContent = textElement.text;
        
        const infoSpan = document.createElement('span');
        infoSpan.className = 'text-item-info';
        infoSpan.textContent = `Size: ${textElement.fontSize}px | Position: (${Math.round(textElement.x)}, ${Math.round(textElement.y)})`;
        
        content.appendChild(textSpan);
        content.appendChild(infoSpan);
        
        const controls = document.createElement('div');
        controls.className = 'text-item-controls';
        
        const sizeControl = document.createElement('div');
        sizeControl.className = 'text-item-size-control';
        
        const sizeInput = document.createElement('input');
        sizeInput.type = 'range';
        sizeInput.min = '20';
        sizeInput.max = '100';
        sizeInput.value = textElement.fontSize;
        sizeInput.addEventListener('input', function() {
            textElement.fontSize = parseInt(this.value);
            sizeValue.textContent = this.value;
            renderCanvas();
        });
        
        const sizeValue = document.createElement('span');
        sizeValue.className = 'text-item-size-value';
        sizeValue.textContent = textElement.fontSize;
        
        sizeControl.appendChild(sizeInput);
        sizeControl.appendChild(sizeValue);
        
        // Color controls for individual text items
        const colorControls = document.createElement('div');
        colorControls.className = 'text-item-color-controls';
        
        const textColorControl = document.createElement('div');
        textColorControl.className = 'color-control-item';
        const textColorLabel = document.createElement('label');
        textColorLabel.textContent = 'Text:';
        const textColorInput = document.createElement('input');
        textColorInput.type = 'color';
        textColorInput.value = textElement.textColor || '#ffffff';
        textColorInput.addEventListener('input', function() {
            textElement.textColor = this.value;
            renderCanvas();
        });
        textColorControl.appendChild(textColorLabel);
        textColorControl.appendChild(textColorInput);
        
        const borderColorControl = document.createElement('div');
        borderColorControl.className = 'color-control-item';
        const borderColorLabel = document.createElement('label');
        borderColorLabel.textContent = 'Border:';
        const borderColorInput = document.createElement('input');
        borderColorInput.type = 'color';
        borderColorInput.value = textElement.borderColor || '#000000';
        borderColorInput.addEventListener('input', function() {
            textElement.borderColor = this.value;
            renderCanvas();
        });
        borderColorControl.appendChild(borderColorLabel);
        borderColorControl.appendChild(borderColorInput);
        
        colorControls.appendChild(textColorControl);
        colorControls.appendChild(borderColorControl);
        
        const selectBtn = document.createElement('button');
        selectBtn.className = 'btn btn-primary';
        selectBtn.textContent = 'Select';
        selectBtn.style.padding = '8px 15px';
        selectBtn.style.fontSize = '0.9em';
        selectBtn.addEventListener('click', function() {
            selectedTextId = textElement.id;
            fontSizeInput.value = textElement.fontSize;
            fontSizeValue.textContent = textElement.fontSize + 'px';
            textColorInput.value = textElement.textColor || '#ffffff';
            borderColorInput.value = textElement.borderColor || '#000000';
            
            // Update color value displays
            const textColorValue = textColorInput.parentElement.querySelector('.color-value');
            const borderColorValue = borderColorInput.parentElement.querySelector('.color-value');
            if (textColorValue) textColorValue.textContent = (textElement.textColor || '#ffffff').toUpperCase();
            if (borderColorValue) borderColorValue.textContent = (textElement.borderColor || '#000000').toUpperCase();
            
            updateTextList();
            renderCanvas();
        });
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', function() {
            textElements = textElements.filter(te => te.id !== textElement.id);
            if (selectedTextId === textElement.id) {
                selectedTextId = null;
            }
            renderCanvas();
        });
        
        controls.appendChild(sizeControl);
        controls.appendChild(colorControls);
        controls.appendChild(selectBtn);
        controls.appendChild(deleteBtn);
        
        li.appendChild(content);
        li.appendChild(controls);
        
        textList.appendChild(li);
    });
}

// Download functionality
downloadBtn.addEventListener('click', function() {
    if (!currentImage) {
        alert('Please select an image first');
        return;
    }
    
    // Create a temporary canvas for download (full resolution)
    const downloadCanvas = document.createElement('canvas');
    downloadCanvas.width = canvas.width;
    downloadCanvas.height = canvas.height;
    const downloadCtx = downloadCanvas.getContext('2d');
    
    // Draw image
    downloadCtx.drawImage(currentImage, 0, 0, downloadCanvas.width, downloadCanvas.height);
    
    // Draw all text elements at full resolution
    textElements.forEach(textElement => {
        // Scale font size from display pixels to canvas pixels for download
        const fontSize = textElement.fontSize * displayScale;
        
        downloadCtx.font = `bold ${fontSize}px Arial, sans-serif`;
        downloadCtx.textAlign = 'center';
        downloadCtx.textBaseline = 'middle';
        
        downloadCtx.fillStyle = textElement.textColor || '#ffffff';
        downloadCtx.strokeStyle = textElement.borderColor || '#000000';
        downloadCtx.lineWidth = Math.max(3, fontSize * 0.08);
        downloadCtx.lineJoin = 'round';
        downloadCtx.miterLimit = 2;
        
        // Text coordinates are already in canvas pixels
        downloadCtx.strokeText(textElement.text, textElement.x, textElement.y);
        downloadCtx.fillText(textElement.text, textElement.x, textElement.y);
    });
    
    // Convert to blob and download
    downloadCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meme.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
});

// Initialize on page load
initTemplateGallery();

