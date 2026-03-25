// ========================================
// DOM ELEMENTS - Getting HTML elements
// ========================================
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const resetBtn = document.getElementById('resetBtn');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const placeholder = document.getElementById('placeholder');
const presetButtons = document.querySelectorAll('.preset-btn');

// File Details Elements
const fileNameEl = document.getElementById('fileName');
const fileExtensionEl = document.getElementById('fileExtension');
const fileSizeEl = document.getElementById('fileSize');
const fileDimensionsEl = document.getElementById('fileDimensions');

// ========================================
// SLIDER ELEMENTS - All filter sliders
// ========================================
const sliders = {
    brightness: document.getElementById('brightnessSlider'),
    contrast: document.getElementById('contrastSlider'),
    exposure: document.getElementById('exposureSlider'),
    saturation: document.getElementById('saturationSlider'),
    hue: document.getElementById('hueSlider'),
    blur: document.getElementById('blurSlider'),
    grayscale: document.getElementById('grayscaleSlider'),
    sepia: document.getElementById('sepiaSlider'),
    opacity: document.getElementById('opacitySlider'),
    invert: document.getElementById('invertSlider'),
    backdropBlur: document.getElementById('backdropBlurSlider')
};

// ========================================
// STATE VARIABLES
// ========================================
let originalImage = null;  // Stores the original image
let currentFile = null;    // Stores current selected file
let history = [];          // Store filter states for undo/redo
let historyIndex = -1;     // Current position in history

// ========================================
// PRESET FILTERS - Each preset has unique settings
// ========================================
const presets = {
    original: {
        brightness: 100,
        contrast: 100,
        exposure: 100,
        saturation: 100,
        hue: 0,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    vintage: {
        brightness: 110,
        contrast: 115,
        exposure: 95,
        saturation: 80,
        hue: 0,
        blur: 0,
        grayscale: 0,
        sepia: 30,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    cold: {
        brightness: 100,
        contrast: 110,
        exposure: 100,
        saturation: 110,
        hue: 180,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    warm: {
        brightness: 110,
        contrast: 105,
        exposure: 110,
        saturation: 120,
        hue: 30,
        blur: 0,
        grayscale: 0,
        sepia: 20,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    dramatic: {
        brightness: 90,
        contrast: 140,
        exposure: 90,
        saturation: 130,
        hue: 0,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    dark: {
        brightness: 70,
        contrast: 120,
        exposure: 80,
        saturation: 110,
        hue: 0,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    sepia: {
        brightness: 105,
        contrast: 110,
        exposure: 100,
        saturation: 70,
        hue: 30,
        blur: 0,
        grayscale: 0,
        sepia: 80,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    noir: {
        brightness: 70,
        contrast: 150,
        exposure: 75,
        saturation: 0,
        hue: 0,
        blur: 0,
        grayscale: 100,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    retro: {
        brightness: 115,
        contrast: 100,
        exposure: 105,
        saturation: 90,
        hue: 20,
        blur: 0,
        grayscale: 0,
        sepia: 25,
        opacity: 90,
        invert: 0,
        backdropBlur: 0
    },
    neon: {
        brightness: 120,
        contrast: 160,
        exposure: 110,
        saturation: 180,
        hue: 280,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    nature: {
        brightness: 105,
        contrast: 110,
        exposure: 105,
        saturation: 130,
        hue: 100,
        blur: 0,
        grayscale: 0,
        sepia: 0,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    },
    sunset: {
        brightness: 115,
        contrast: 120,
        exposure: 115,
        saturation: 140,
        hue: 15,
        blur: 0,
        grayscale: 0,
        sepia: 40,
        opacity: 100,
        invert: 0,
        backdropBlur: 0
    }
};

// ========================================
// EVENT LISTENERS
// ========================================
// File upload button
uploadBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileUpload);

// Reset button
resetBtn.addEventListener('click', resetFilters);

// Undo/Redo buttons
undoBtn.addEventListener('click', undoAction);
redoBtn.addEventListener('click', redoAction);

// Download button
downloadBtn.addEventListener('click', downloadImage);

// Slider inputs - apply filters when changed
Object.values(sliders).forEach(slider => {
    slider.addEventListener('input', () => {
        applyFilters();
    });
});

// Preset buttons - apply preset when clicked
presetButtons.forEach(btn => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
});

// ========================================
// FUNCTION: Handle File Upload
// ========================================
function handleFileUpload(event) {
    let file = event.target.files[0];  // Get selected file
    if (!file) return;  // Exit if no file selected

    // Check if file is HEIC/HEIF format
    if (file.type === 'image/heic' || file.type === 'image/heif' || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
        // Convert HEIC to JPEG
        convertHeicToJpeg(file).then(convertedFile => {
            currentFile = convertedFile;
            updateFileDetails(file);  // Show original file info
            loadImage(convertedFile);
        }).catch(error => {
            console.error('HEIC conversion error:', error);
            alert('Error converting HEIC image. Please try another image.');
        });
    } else {
        currentFile = file;  // Save current file
        updateFileDetails(file);
        loadImage(file);
    }
}

// ========================================
// FUNCTION: Convert HEIC to JPEG
// ========================================
function convertHeicToJpeg(file) {
    return new Promise((resolve, reject) => {
        // If heic2any is available, use it
        if (typeof heic2any !== 'undefined') {
            heic2any({
                blob: file,
                toType: 'image/jpeg',
                quality: 0.9
            }).then(convertedBlob => {
                // Create new File object from converted blob
                const newFile = new File([convertedBlob], file.name.replace(/\.heic$/i, '.jpg'), { type: 'image/jpeg' });
                resolve(newFile);
            }).catch(error => {
                reject(error);
            });
        } else {
            // Fallback: try to load as is
            reject(new Error('HEIC conversion library not loaded'));
        }
    });
}

// ========================================
// FUNCTION: Load Image
// ========================================
function loadImage(file) {
    // Read the image file
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            originalImage = img;  // Save original image

            // Get canvas wrapper dimensions
            const wrapperWidth = canvas.parentElement.clientWidth;
            const wrapperHeight = canvas.parentElement.clientHeight;
            
            // Calculate scaling to fit image in wrapper while maintaining aspect ratio
            let canvasWidth = img.width;
            let canvasHeight = img.height;
            
            // Scale down if image is larger than wrapper
            if (img.width > wrapperWidth || img.height > wrapperHeight) {
                const widthRatio = wrapperWidth / img.width;
                const heightRatio = wrapperHeight / img.height;
                const scale = Math.min(widthRatio, heightRatio);
                
                canvasWidth = Math.floor(img.width * scale);
                canvasHeight = Math.floor(img.height * scale);
            }
            
            // Set canvas size
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;

            // Update dimensions in file details with original image size
            fileDimensionsEl.textContent = `${img.width} × ${img.height} px`;

            // Draw scaled image on canvas
            ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
            placeholder.style.display = 'none';  // Hide placeholder
            
            // Initialize history for new image
            history = [];
            historyIndex = -1;
            saveToHistory();
            updateHistoryButtons();
            
            // Activate original preset
            document.querySelector('[data-preset="original"]').classList.add('active');
        };
        img.src = e.target.result;  // Set image source
    };
    reader.readAsDataURL(file);  // Read file as data URL
}

// ========================================
// FUNCTION: Update File Details
// ========================================
function updateFileDetails(file) {
    // Get file name and extension
    const fileName = file.name;
    const extension = getFileExtension(fileName);
    const fileSize = formatFileSize(file.size);

    // Update file details in UI
    fileNameEl.textContent = fileName;
    fileExtensionEl.textContent = extension.toUpperCase() || 'Unknown';
    fileSizeEl.textContent = fileSize;
}

// ========================================
// FUNCTION: Get File Extension
// ========================================
function getFileExtension(fileName) {
    // Split by dot and get last part
    const parts = fileName.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : 'Unknown';
}

// ========================================
// FUNCTION: Format File Size
// ========================================
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;  // 1 KB = 1024 bytes
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

// ========================================
// FUNCTION: Clear File Details
// ========================================
function clearFileDetails() {
    fileNameEl.textContent = 'No file selected';
    fileExtensionEl.textContent = '-';
    fileSizeEl.textContent = '-';
    fileDimensionsEl.textContent = '-';
}

// ========================================
// FUNCTION: Apply Filters
// ========================================
function applyFilters() {
    if (!originalImage) return;  // Exit if no image loaded

    // Get current slider values
    const brightness = sliders.brightness.value;
    const contrast = sliders.contrast.value;
    const exposure = sliders.exposure.value;
    const saturation = sliders.saturation.value;
    const hue = sliders.hue.value;
    const blur = sliders.blur.value;
    const grayscale = sliders.grayscale.value;
    const sepia = sliders.sepia.value;
    const opacity = sliders.opacity.value;
    const invert = sliders.invert.value;
    const backdropBlur = sliders.backdropBlur.value;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw blurred background if backdrop blur is active
    if (backdropBlur > 0) {
        const bgBrightness = Math.max(40, Math.min(100, brightness * 0.6));  // Darken background
        ctx.filter = `blur(${backdropBlur}px) brightness(${bgBrightness}%)`;
        ctx.globalAlpha = 0.3;  // More transparent
        ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;  // Reset alpha
        ctx.filter = 'none';  // Reset filter before main image
    }

    // Apply exposure as brightness adjustment (canvas doesn't have native exposure filter)
    const adjustedBrightness = (brightness * exposure) / 100;

    // Build filter string on single line (no newlines) for canvas compatibility
    ctx.filter = `brightness(${adjustedBrightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg) blur(${blur}px) grayscale(${grayscale}%) sepia(${sepia}%) invert(${invert}%) opacity(${opacity}%)`;

    // Draw filtered image on canvas
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';  // Reset filter

    // Save state to history after rendering
    saveToHistory();
    updateHistoryButtons();
}


// ========================================
// FUNCTION: Save Current State to History
// ========================================
function saveToHistory() {
    // Remove any redo states if we're modifying after an undo
    history = history.slice(0, historyIndex + 1);
    
    // Store current slider values
    const state = {
        brightness: sliders.brightness.value,
        contrast: sliders.contrast.value,
        exposure: sliders.exposure.value,
        saturation: sliders.saturation.value,
        hue: sliders.hue.value,
        blur: sliders.blur.value,
        grayscale: sliders.grayscale.value,
        sepia: sliders.sepia.value,
        opacity: sliders.opacity.value,
        invert: sliders.invert.value,
        backdropBlur: sliders.backdropBlur.value
    };
    
    history.push(state);
    historyIndex = history.length - 1;
}

// ========================================
// FUNCTION: Update Undo/Redo Button States
// ========================================
function updateHistoryButtons() {
    undoBtn.disabled = historyIndex <= 0;  // Disable if at start
    redoBtn.disabled = historyIndex >= history.length - 1;  // Disable if at end
}

// ========================================
// FUNCTION: Undo Action
// ========================================
function undoAction() {
    if (historyIndex > 0) {
        historyIndex--;
        applyHistoryState();
    }
}

// ========================================
// FUNCTION: Redo Action
// ========================================
function redoAction() {
    if (historyIndex < history.length - 1) {
        historyIndex++;
        applyHistoryState();
    }
}

// ========================================
// FUNCTION: Apply History State
// ========================================
function applyHistoryState() {
    if (historyIndex < 0 || historyIndex >= history.length) return;
    
    const state = history[historyIndex];
    
    // Update sliders without saving to history
    sliders.brightness.value = state.brightness;
    sliders.contrast.value = state.contrast;
    sliders.exposure.value = state.exposure;
    sliders.saturation.value = state.saturation;
    sliders.hue.value = state.hue;
    sliders.blur.value = state.blur;
    sliders.grayscale.value = state.grayscale;
    sliders.sepia.value = state.sepia;
    sliders.opacity.value = state.opacity;
    sliders.invert.value = state.invert;
    sliders.backdropBlur.value = state.backdropBlur;
    
    // Render without saving to history again
    renderFilters();
    updateHistoryButtons();
}

// ========================================
// FUNCTION: Render Filters (no history save)
// ========================================
function renderFilters() {
    if (!originalImage) return;

    const brightness = sliders.brightness.value;
    const contrast = sliders.contrast.value;
    const exposure = sliders.exposure.value;
    const saturation = sliders.saturation.value;
    const hue = sliders.hue.value;
    const blur = sliders.blur.value;
    const grayscale = sliders.grayscale.value;
    const sepia = sliders.sepia.value;
    const opacity = sliders.opacity.value;
    const invert = sliders.invert.value;
    const backdropBlur = sliders.backdropBlur.value;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (backdropBlur > 0) {
        const bgBrightness = Math.max(40, Math.min(100, brightness * 0.6));
        ctx.filter = `blur(${backdropBlur}px) brightness(${bgBrightness}%)`;
        ctx.globalAlpha = 0.3;
        ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        ctx.filter = 'none';
    }

    const adjustedBrightness = (brightness * exposure) / 100;
    ctx.filter = `brightness(${adjustedBrightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg) blur(${blur}px) grayscale(${grayscale}%) sepia(${sepia}%) invert(${invert}%) opacity(${opacity}%)`;
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    ctx.filter = 'none';
}

// ========================================
// FUNCTION: Reset All Filters
// ========================================
function resetFilters() {
    // Set all sliders to default values
    sliders.brightness.value = 100;
    sliders.contrast.value = 100;
    sliders.exposure.value = 100;
    sliders.saturation.value = 100;
    sliders.hue.value = 0;
    sliders.blur.value = 0;
    sliders.grayscale.value = 0;
    sliders.sepia.value = 0;
    sliders.opacity.value = 100;
    sliders.invert.value = 0;
    sliders.backdropBlur.value = 0;

    // Redraw image with original settings using applyFilters for consistency
    if (originalImage) {
        applyFilters();
    }

    // Remove active state from all preset buttons
    presetButtons.forEach(btn => btn.classList.remove('active'));
    
    // Activate original preset button
    const originalBtn = document.querySelector('[data-preset="original"]');
    if (originalBtn) originalBtn.classList.add('active');
}

// ========================================
// FUNCTION: Apply Preset Filter
// ========================================
function applyPreset(presetName) {
    if (!originalImage) return;  // Exit if no image loaded

    const preset = presets[presetName];  // Get preset settings
    if (!preset) return;  // Exit if preset not found

    // Apply preset values to all sliders
    sliders.brightness.value = preset.brightness;
    sliders.contrast.value = preset.contrast;
    sliders.exposure.value = preset.exposure;
    sliders.saturation.value = preset.saturation;
    sliders.hue.value = preset.hue;
    sliders.blur.value = preset.blur;
    sliders.grayscale.value = preset.grayscale;
    sliders.sepia.value = preset.sepia;
    sliders.opacity.value = preset.opacity;
    sliders.invert.value = preset.invert;
    sliders.backdropBlur.value = preset.backdropBlur;

    // Update preset button styles
    presetButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.preset === presetName) {
            btn.classList.add('active');  // Highlight active preset
        }
    });

    // Apply the filters
    applyFilters();
}

// ========================================
// FUNCTION: Download Image
// ========================================
function downloadImage() {
    if (!canvas.width || !canvas.height) {
        alert('Please upload an image first!');
        return;  // Exit if no image on canvas
    }

    // Create download link
    const link = document.createElement('a');
    
    // Get file name without extension
    const baseFileName = currentFile 
        ? currentFile.name.split('.')[0] 
        : 'edited_image';
    
    // Add timestamp for uniqueness
    const timestamp = new Date().toISOString().slice(0, 10);
    const fileName = `${baseFileName}_edited_${timestamp}.png`;

    // Set download properties and trigger download
    link.href = canvas.toDataURL('image/png');
    link.download = fileName;
    link.click();  // Simulate click to download
}