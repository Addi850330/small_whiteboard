document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('drawingCanvas');
    const ctx = canvas.getContext('2d');
    
    // Tools
    const colorPicker = document.getElementById('colorPicker');
    const colorWrapper = document.querySelector('.color-picker-wrapper');
    const lineWidthSlider = document.getElementById('lineWidth');
    const lineWidthValue = document.getElementById('lineWidthValue');
    const clearBtn = document.getElementById('clearBtn');
    const saveBtn = document.getElementById('saveBtn');
    
    // State
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;
    let strokeColor = '#000000';
    let strokeWidth = 5;

    // Adjust canvas size to match container
    function resizeCanvas() {
        const rect = canvas.parentElement.getBoundingClientRect();
        // Set actual size in memory (scaled to account for extra pixel density)
        // using window.devicePixelRatio for sharper lines on retina displays
        const dpr = window.devicePixelRatio || 1;
        
        // Save previous content if it exists
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        if (canvas.width > 0 && canvas.height > 0) {
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            tempCtx.drawImage(canvas, 0, 0);
        }

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        // Normalize coordinate system to use css pixels
        ctx.scale(dpr, dpr);

        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        // Restore content or fill white background
        if (tempCanvas.width > 0) {
            ctx.drawImage(tempCanvas, 0, 0, rect.width, rect.height);
        } else {
            fillWhiteBackground();
        }

        // Must reset context properties after resize
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    function fillWhiteBackground() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Initialize
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas(); // Initial setup
    
    // Set initial wrapper background color to match picker
    colorWrapper.style.backgroundColor = colorPicker.value;

    function getCoordinates(e) {
        const rect = canvas.getBoundingClientRect();
        let clientX = e.clientX;
        let clientY = e.clientY;
        
        // Handle touch events
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        }

        return [
            clientX - rect.left,
            clientY - rect.top
        ];
    }

    function startDrawing(e) {
        if (e.button && e.button !== 0) return; // Only trigger on left mouse button
        
        isDrawing = true;
        const [x, y] = getCoordinates(e);
        [lastX, lastY] = [x, y];
        
        // Draw a dot immediately so clicking without moving creates a point
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(lastX, lastY);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
    }

    function draw(e) {
        if (!isDrawing) return;
        
        // Prevent scrolling on touch devices
        e.preventDefault();

        const [x, y] = getCoordinates(e);

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();

        [lastX, lastY] = [x, y];
    }

    function stopDrawing() {
        isDrawing = false;
        ctx.beginPath(); // Start a new path for next stroke
    }

    // Event Listeners for drawing (Mouse)
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    // Event Listeners for drawing (Touch)
    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);
    canvas.addEventListener('touchcancel', stopDrawing);

    // Color Picker
    colorPicker.addEventListener('input', (e) => {
        strokeColor = e.target.value;
        colorWrapper.style.backgroundColor = strokeColor;
    });

    // Line Width Slider
    lineWidthSlider.addEventListener('input', (e) => {
        strokeWidth = e.target.value;
        lineWidthValue.textContent = strokeWidth;
    });

    // Clear Button
    clearBtn.addEventListener('click', () => {
        // Adding a small animation to the button
        clearBtn.style.transform = 'scale(0.95)';
        setTimeout(() => clearBtn.style.transform = 'scale(1)', 100);
        
        // Clear canvas but keep white background
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        fillWhiteBackground();
    });

    // Save Button
    saveBtn.addEventListener('click', () => {
        // Adding a small animation to the button
        saveBtn.style.transform = 'scale(0.95)';
        setTimeout(() => saveBtn.style.transform = 'scale(1)', 100);

        const dataURL = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `canvas-drawing-${new Date().getTime()}.png`;
        link.href = dataURL;
        link.click();
    });
});
