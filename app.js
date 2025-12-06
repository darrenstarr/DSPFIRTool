/**
 * Main DSP Learning Tool Application
 */

class DSPLearningTool {
    constructor() {
        // State variables
        this.currentImage = null;
        this.imagePixelData = null;
        this.currentChannel = 'Y';
        this.selectedRowIndex = null;
        this.selectedRowSignal = null;
        
        // DSP Analysis
        this.dtftResult = null;
        this.firCoefficients = null;
        this.convolutionResult = null;
        
        // Visualizers
        this.imageVisualizer = new ImageVisualizer('imageCanvas');
        this.signalVisualizer = new SignalVisualizer('signalCanvas');
        this.zplaneVisualizer = new ZPlaneVisualizer('zplaneCanvas');
        this.frequencyVisualizer = new FrequencyResponseVisualizer('frequencyCanvas');
        this.convolutionVisualizer = new SignalVisualizer('convolutionCanvas');
        this.magnifiedConvolutionVisualizer = new MagnifiedConvolutionVisualizer('magnifiedConvolutionCanvas');
        this.firFrequencyVisualizer = new FrequencyResponseVisualizer('firFrequencyCanvas');
        this.coefficientsVisualizer = new Canvas2DVisualizer('coefficientsCanvas');
        this.polesZerosVisualizer = new PolesZerosLineVisualizer('polesZerosCanvas');

        // Selection parameters
        this.poleSelectionParams = {
            centerX: 0,
            centerY: 0,
            radius: 0.5
        };

        this.firFilterLength = 31;

        this.convolutionParams = {
            position: 50,
            windowWidth: 50
        };

        this.isDraggingConvolution = false;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupResponsiveCanvases();
        this.loadDefaultImage();
    }

    setupResponsiveCanvases() {
        // Function to resize all canvases to fill their containers
        const resizeCanvases = () => {
            [this.imageVisualizer, this.signalVisualizer, this.zplaneVisualizer, 
             this.frequencyVisualizer, this.convolutionVisualizer, this.magnifiedConvolutionVisualizer,
             this.firFrequencyVisualizer, this.coefficientsVisualizer]
            .forEach(visualizer => {
                if (visualizer && visualizer.canvas) {
                    const container = visualizer.canvas.parentElement;
                    visualizer.canvas.width = container.offsetWidth;
                    visualizer.canvas.height = container.offsetHeight;
                }
            });
            
            // Re-render after resize
            this.render();
        };
        
        // Resize on window resize
        window.addEventListener('resize', resizeCanvases);
        
        // Initial resize
        resizeCanvases();
    }

    setupEventListeners() {
        // Image loading
        document.getElementById('loadImageBtn').addEventListener('click', () => this.loadImageFromUrl());
        document.getElementById('loadDefaultBtn').addEventListener('click', () => this.loadDefaultImage());

        // Channel selection
        document.querySelectorAll('.channel-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectChannel(e.target.dataset.channel));
        });

        // Image click for row selection
        this.imageVisualizer.canvas.addEventListener('click', (e) => this.handleImageClick(e));
        this.imageVisualizer.canvas.addEventListener('mousemove', (e) => this.handleImageMouseMove(e));

        // Z-Plane interactive controls
        this.zplaneVisualizer.canvas.addEventListener('click', (e) => this.handleZPlaneClick(e));
        this.zplaneVisualizer.canvas.addEventListener('wheel', (e) => this.handleZPlaneWheel(e), { passive: false });
        this.zplaneVisualizer.canvas.addEventListener('mousemove', (e) => this.handleZPlaneDrag(e));

        // Convolution window dragging
        this.convolutionVisualizer.canvas.addEventListener('mousedown', (e) => this.handleConvolutionMouseDown(e));
        this.convolutionVisualizer.canvas.addEventListener('mousemove', (e) => this.handleConvolutionMouseMove(e));
        this.convolutionVisualizer.canvas.addEventListener('mouseup', (e) => this.handleConvolutionMouseUp(e));
        this.convolutionVisualizer.canvas.addEventListener('mouseleave', (e) => this.handleConvolutionMouseUp(e));

        // Pole selection sliders (kept for backup)
        document.getElementById('poleRadius').addEventListener('input', (e) => {
            this.poleSelectionParams.radius = parseFloat(e.target.value);
            document.getElementById('radiusValue').textContent = e.target.value;
            this.generateFIR();
        });

        document.getElementById('poleCenterX').addEventListener('input', (e) => {
            this.poleSelectionParams.centerX = parseFloat(e.target.value);
            document.getElementById('centerXValue').textContent = e.target.value;
            this.generateFIR();
        });

        document.getElementById('poleCenterY').addEventListener('input', (e) => {
            this.poleSelectionParams.centerY = parseFloat(e.target.value);
            document.getElementById('centerYValue').textContent = e.target.value;
            this.generateFIR();
        });

        // FIR filter length buttons
        document.getElementById('firLengthDown').addEventListener('click', () => {
            this.firFilterLength = Math.max(5, this.firFilterLength - 2);
            document.getElementById('firLengthValue').textContent = this.firFilterLength;
            this.generateFIR();
        });

        document.getElementById('firLengthUp').addEventListener('click', () => {
            this.firFilterLength = Math.min(127, this.firFilterLength + 2);
            document.getElementById('firLengthValue').textContent = this.firFilterLength;
            this.generateFIR();
        });

        // FIR generation
        document.getElementById('generateFIRBtn').addEventListener('click', () => this.generateFIR());

        // Convolution step buttons
        document.getElementById('convolutionBack').addEventListener('click', () => this.stepConvolutionBack());
        document.getElementById('convolutionForward').addEventListener('click', () => this.stepConvolutionForward());

        document.getElementById('windowWidth').addEventListener('input', (e) => {
            this.convolutionParams.windowWidth = parseFloat(e.target.value);
            document.getElementById('windowWidthValue').textContent = e.target.value + '%';
            this.updateConvolution();
        });

        // Display options
        document.getElementById('showGrid').addEventListener('change', () => this.render());
        document.getElementById('showPolesZeros').addEventListener('change', () => this.render());
        document.getElementById('showMagnitude').addEventListener('change', () => this.render());

        // Control panel collapse toggle
        document.getElementById('togglePanel').addEventListener('click', () => {
            const panel = document.getElementById('controlPanel');
            const button = document.getElementById('togglePanel');
            panel.classList.toggle('collapsed');
            button.textContent = panel.classList.contains('collapsed') ? '▼' : '▶';
        });
    }

    async loadImageFromUrl() {
        const url = document.getElementById('imageUrl').value || 
                   'https://upload.wikimedia.org/wikipedia/commons/b/b1/New_view_of_the_Pillars_of_Creation_%E2%80%94_infrared_Heic1501b.jpg';
        
        try {
            document.body.classList.add('loading');
            const img = await ImageProcessor.loadImage(url);
            this.currentImage = img;
            this.imagePixelData = ImageProcessor.getPixelData(img);
            this.render();
            document.body.classList.remove('loading');
        } catch (error) {
            alert('Error loading image: ' + error.message);
            document.body.classList.remove('loading');
        }
    }

    async loadDefaultImage() {
        document.getElementById('imageUrl').value = 'https://upload.wikimedia.org/wikipedia/commons/b/b1/New_view_of_the_Pillars_of_Creation_%E2%80%94_infrared_Heic1501b.jpg';
        await this.loadImageFromUrl();
    }

    selectChannel(channel) {
        this.currentChannel = channel;
        
        // Update button state
        document.querySelectorAll('.channel-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-channel="${channel}"]`).classList.add('active');

        // Reset row selection and re-render
        this.selectedRowIndex = null;
        this.selectedRowSignal = null;
        this.render();
    }

    handleImageClick(e) {
        if (!this.currentImage) return;

        const canvas = this.imageVisualizer.canvas;
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Account for canvas resolution vs CSS size
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        const canvasClickY = clickY * scaleY;

        // Get the overlay info from the last render
        const overlayInfo = this.lastImageOverlayInfo;
        if (!overlayInfo) return;

        // Convert canvas Y to image row using scaledHeight
        const relativeY = (canvasClickY - overlayInfo.offsetY) / (overlayInfo.scaledHeight / this.currentImage.height);
        const rowIndex = Math.floor(relativeY);

        if (rowIndex >= 0 && rowIndex < this.currentImage.height) {
            this.selectedRowIndex = rowIndex;
            this.extractAndAnalyzeRow();
        }
    }

    handleImageMouseMove(e) {
        if (!this.currentImage) return;

        const canvas = this.imageVisualizer.canvas;
        const rect = canvas.getBoundingClientRect();
        const mouseY = e.clientY - rect.top;

        // Account for canvas resolution vs CSS size
        const scaleY = canvas.height / rect.height;
        const canvasMouseY = mouseY * scaleY;

        // Get overlay info to check if cursor is over the image
        const overlayInfo = this.lastImageOverlayInfo;
        if (overlayInfo) {
            // Only show cursor if it's within the image bounds
            if (canvasMouseY >= overlayInfo.offsetY && canvasMouseY <= overlayInfo.offsetY + overlayInfo.scaledHeight) {
                this.render({ cursorY: canvasMouseY });
            } else {
                this.render({ cursorY: undefined });
            }
        }
    }

    extractAndAnalyzeRow() {
        if (this.selectedRowIndex === null || !this.imagePixelData) return;

        // Extract channel data
        const channelData = ImageProcessor.extractChannel(
            this.imagePixelData,
            this.currentChannel
        );

        // Get row signal
        this.selectedRowSignal = ImageProcessor.getRow(
            channelData,
            this.imagePixelData.width,
            this.imagePixelData.height,
            this.selectedRowIndex
        );

        // Perform DTFT
        this.dtftResult = SignalProcessor.estimatePolesZeros(this.selectedRowSignal);

        // Update UI
        document.getElementById('selectedRowInfo').textContent = 
            `Row ${this.selectedRowIndex} selected (${this.currentChannel} channel)`;

        this.render();
    }

    updateZPlane() {
        if (!this.dtftResult) return;
        this.render();
    }

    generateFIR() {
        if (!this.dtftResult) {
            alert('Please select a row first');
            return;
        }

        // Generate FIR with current pole selection and filter length
        const zPoints = this.dtftResult.zPoints;
        this.firCoefficients = SignalProcessor.generateAdvancedFIR(
            {
                ...this.poleSelectionParams,
                zPoints: zPoints
            },
            this.firFilterLength
        );

        // Apply FIR to selected row
        if (this.selectedRowSignal) {
            this.convolutionResult = MathUtils.convolveZeroCentered(
                this.selectedRowSignal,
                this.firCoefficients
            );
        }

        this.render();
    }

    updateConvolution() {
        if (!this.selectedRowSignal || !this.firCoefficients) return;

        // Apply FIR filter to the entire signal up to the window position
        const signalLen = this.selectedRowSignal.length;
        const windowStart = Math.floor((this.convolutionParams.position / 100) * signalLen);
        
        // Create a copy of the original signal
        this.convolutionResult = this.selectedRowSignal.map(x => x);
        
        // Apply filter to all points up to and including the window
        for (let n = 0; n <= windowStart + this.firCoefficients.length && n < signalLen; n++) {
            let sum = 0;
            for (let m = 0; m < this.firCoefficients.length; m++) {
                const idx = n - m + Math.floor(this.firCoefficients.length / 2);
                if (idx >= 0 && idx < signalLen) {
                    sum += this.selectedRowSignal[idx] * this.firCoefficients[m];
                }
            }
            this.convolutionResult[n] = sum;
        }

        this.render();
    }

    stepConvolutionBack() {
        if (!this.selectedRowSignal) return;
        // Step by 1 sample, converted to percentage
        const signalLen = this.selectedRowSignal.length;
        const stepSize = (1 / signalLen) * 100;
        const newPosition = Math.max(0, this.convolutionParams.position - stepSize);
        this.convolutionParams.position = newPosition;
        this.updateConvolution();
    }

    stepConvolutionForward() {
        if (!this.selectedRowSignal) return;
        // Step by 1 sample, converted to percentage
        const signalLen = this.selectedRowSignal.length;
        const stepSize = (1 / signalLen) * 100;
        const newPosition = Math.min(100, this.convolutionParams.position + stepSize);
        this.convolutionParams.position = newPosition;
        this.updateConvolution();
    }

    render(options = {}) {
        // Image visualization
        if (this.currentImage) {
            this.lastImageOverlayInfo = this.imageVisualizer.drawImageWithOverlay(
                this.currentImage,
                {
                    selectedRow: this.selectedRowIndex,
                    cursorY: options.cursorY
                }
            );
        }

        // Signal visualization
        if (this.selectedRowSignal) {
            this.signalVisualizer.drawSignalWithWindow(
                this.selectedRowSignal,
                {
                    color: this.getChannelColor(this.currentChannel),
                    showGrid: document.getElementById('showGrid').checked
                }
            );
        }

        // Z-Plane visualization
        if (this.dtftResult && this.dtftResult.zPoints) {
            this.zplaneVisualizer.drawZPlane(
                this.dtftResult.zPoints,
                {
                    selectedRegion: document.getElementById('showPolesZeros').checked ? 
                        this.poleSelectionParams : null
                }
            );
        }

        // Frequency response
        if (this.dtftResult) {
            this.frequencyVisualizer.drawMagnitudeResponse(
                this.dtftResult.frequencies,
                this.dtftResult.magnitude,
                {
                    showGrid: document.getElementById('showGrid').checked,
                    useDb: true
                }
            );
        }

        // Poles and Zeros line plot
        if (this.dtftResult && this.selectedRowSignal) {
            const polesZeros = SignalProcessor.extractPolesZeros(this.dtftResult.magnitude);
            this.polesZerosVisualizer.drawPolesZerosLine(
                this.dtftResult.frequencies,
                polesZeros,
                {
                    showGrid: document.getElementById('showGrid').checked
                }
            );
        }

        // Convolution result
        if (this.convolutionResult) {
            this.convolutionVisualizer.clear();
            
            const signalLen = this.selectedRowSignal.length;
            const scaleX = this.convolutionVisualizer.width / signalLen;
            const centerY = this.convolutionVisualizer.height / 2;
            const scaleY = (this.convolutionVisualizer.height - 20) / 2;

            // Window size should match the FIR filter length
            const filterLen = this.firCoefficients.length;
            const windowLen = Math.floor((filterLen / signalLen) * this.convolutionVisualizer.width);
            const windowStart = Math.floor((this.convolutionParams.position / 100) * signalLen);
            const windowEnd = Math.min(windowStart + filterLen, signalLen);

            // Background regions
            // Filtered region (left)
            this.convolutionVisualizer.ctx.fillStyle = 'rgba(100, 181, 246, 0.1)';
            this.convolutionVisualizer.ctx.fillRect(0, 0, windowStart * scaleX, this.convolutionVisualizer.height);

            // Window region (active filter area)
            this.convolutionVisualizer.ctx.fillStyle = 'rgba(107, 255, 100, 0.15)';
            this.convolutionVisualizer.ctx.fillRect(windowStart * scaleX, 0, (windowEnd - windowStart) * scaleX, this.convolutionVisualizer.height);

            // Unfiltered region (right)
            this.convolutionVisualizer.ctx.fillStyle = 'rgba(200, 100, 100, 0.1)';
            this.convolutionVisualizer.ctx.fillRect(windowEnd * scaleX, 0, this.convolutionVisualizer.width - windowEnd * scaleX, this.convolutionVisualizer.height);

            // Draw filtered signal on the left (before the window)
            this.convolutionVisualizer.ctx.strokeStyle = '#64B5F6';
            this.convolutionVisualizer.ctx.lineWidth = 1.5;
            this.convolutionVisualizer.ctx.beginPath();
            for (let i = 0; i < windowStart && i < signalLen; i++) {
                const x = i * scaleX;
                const y = centerY - this.convolutionResult[i] * scaleY;
                if (i === 0) {
                    this.convolutionVisualizer.ctx.moveTo(x, y);
                } else {
                    this.convolutionVisualizer.ctx.lineTo(x, y);
                }
            }
            this.convolutionVisualizer.ctx.stroke();

            // Draw filtered signal in the window (currently being filtered)
            this.convolutionVisualizer.ctx.strokeStyle = '#6BFF64';
            this.convolutionVisualizer.ctx.lineWidth = 2.5;
            this.convolutionVisualizer.ctx.beginPath();
            for (let i = windowStart; i < windowEnd; i++) {
                const x = i * scaleX;
                const y = centerY - this.convolutionResult[i] * scaleY;
                if (i === windowStart) {
                    this.convolutionVisualizer.ctx.moveTo(x, y);
                } else {
                    this.convolutionVisualizer.ctx.lineTo(x, y);
                }
            }
            this.convolutionVisualizer.ctx.stroke();

            // Draw unfiltered (original) signal on the right (after the window)
            this.convolutionVisualizer.ctx.strokeStyle = '#FF9999';
            this.convolutionVisualizer.ctx.lineWidth = 1.5;
            this.convolutionVisualizer.ctx.beginPath();
            for (let i = windowEnd; i < signalLen; i++) {
                const x = i * scaleX;
                const y = centerY - this.selectedRowSignal[i] * scaleY;
                if (i === windowEnd) {
                    this.convolutionVisualizer.ctx.moveTo(x, y);
                } else {
                    this.convolutionVisualizer.ctx.lineTo(x, y);
                }
            }
            this.convolutionVisualizer.ctx.stroke();

            // Draw axis
            this.convolutionVisualizer.ctx.strokeStyle = '#666666';
            this.convolutionVisualizer.ctx.lineWidth = 1;
            this.convolutionVisualizer.ctx.beginPath();
            this.convolutionVisualizer.ctx.moveTo(0, centerY);
            this.convolutionVisualizer.ctx.lineTo(this.convolutionVisualizer.width, centerY);
            this.convolutionVisualizer.ctx.stroke();

            // Draw window markers (filter width)
            this.convolutionVisualizer.ctx.strokeStyle = '#FFD93D';
            this.convolutionVisualizer.ctx.lineWidth = 2;
            this.convolutionVisualizer.ctx.setLineDash([5, 5]);
            this.convolutionVisualizer.ctx.beginPath();
            this.convolutionVisualizer.ctx.moveTo(windowStart * scaleX, 0);
            this.convolutionVisualizer.ctx.lineTo(windowStart * scaleX, this.convolutionVisualizer.height);
            this.convolutionVisualizer.ctx.stroke();
            this.convolutionVisualizer.ctx.beginPath();
            this.convolutionVisualizer.ctx.moveTo(windowEnd * scaleX, 0);
            this.convolutionVisualizer.ctx.lineTo(windowEnd * scaleX, this.convolutionVisualizer.height);
            this.convolutionVisualizer.ctx.stroke();
            this.convolutionVisualizer.ctx.setLineDash([]);

            // Labels
            this.convolutionVisualizer.drawText('Filtered', 5, 5, { font: '10px Arial' });
            this.convolutionVisualizer.drawText('Filter Window (FIR)', windowStart * scaleX + 5, 5, { font: '10px Arial', color: '#6BFF64' });
            this.convolutionVisualizer.drawText('Original', windowEnd * scaleX + 5, 5, { font: '10px Arial', color: '#FF9999' });
        }

        // Magnified Convolution View
        if (this.convolutionResult && this.firCoefficients) {
            this.magnifiedConvolutionVisualizer.drawMagnifiedConvolution({
                selectedRowSignal: this.selectedRowSignal,
                convolutionResult: this.convolutionResult,
                firCoefficients: this.firCoefficients,
                windowStart: Math.floor((this.convolutionParams.position / 100) * this.selectedRowSignal.length),
                windowEnd: Math.min(
                    this.selectedRowSignal.length,
                    Math.floor((this.convolutionParams.position / 100) * this.selectedRowSignal.length) + this.firCoefficients.length
                ),
                magnificationFactor: 3
            });
        }

        // FIR Frequency Response
        if (this.firCoefficients) {
            const firFreqResponse = SignalProcessor.frequencyResponse(this.firCoefficients);
            this.firFrequencyVisualizer.drawFIRFrequencyResponse(
                firFreqResponse.frequencies,
                firFreqResponse.magnitude,
                firFreqResponse.phase,
                {
                    useDb: true
                }
            );
        }

        // FIR Coefficients
        if (this.firCoefficients) {
            // Draw bars (which handles its own clearing)
            this.coefficientsVisualizer.drawBars(
                this.firCoefficients,
                { color: '#6BFF64', normalize: false }
            );
            
            // Draw axis
            this.coefficientsVisualizer.ctx.strokeStyle = '#666666';
            this.coefficientsVisualizer.ctx.lineWidth = 1;
            this.coefficientsVisualizer.ctx.beginPath();
            this.coefficientsVisualizer.ctx.moveTo(0, this.coefficientsVisualizer.height - 10);
            this.coefficientsVisualizer.ctx.lineTo(this.coefficientsVisualizer.width, this.coefficientsVisualizer.height - 10);
            this.coefficientsVisualizer.ctx.stroke();

            this.coefficientsVisualizer.drawText('Coefficient Index', 
                this.coefficientsVisualizer.width - 100, 
                this.coefficientsVisualizer.height - 5, 
                { font: '10px Arial' }
            );
        }
    }

    getChannelColor(channel) {
        const colors = {
            'R': '#FF6B6B',
            'G': '#51CF66',
            'B': '#64B5F6',
            'Y': '#FFD93D'
        };
        return colors[channel] || '#64B5F6';
    }

    handleZPlaneClick(e) {
        if (!this.dtftResult) return;

        const canvas = this.zplaneVisualizer.canvas;
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // Account for canvas resolution vs CSS size
        const scaleX = canvas.width / canvas.offsetWidth;
        const scaleY = canvas.height / canvas.offsetHeight;
        
        const scaledX = clickX * scaleX;
        const scaledY = clickY * scaleY;

        // Convert screen coordinates to Z-plane coordinates
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(canvas.width, canvas.height) / 2 - 30;

        const relX = (scaledX - centerX) / radius;
        const relY = -(scaledY - centerY) / radius;

        // Clamp to reasonable values (unit circle, with some margin)
        this.poleSelectionParams.centerX = Math.max(-1.5, Math.min(1.5, relX));
        this.poleSelectionParams.centerY = Math.max(-1.5, Math.min(1.5, relY));

        // Update sliders to match
        document.getElementById('poleCenterX').value = this.poleSelectionParams.centerX;
        document.getElementById('poleCenterY').value = this.poleSelectionParams.centerY;
        document.getElementById('centerXValue').textContent = this.poleSelectionParams.centerX.toFixed(2);
        document.getElementById('centerYValue').textContent = this.poleSelectionParams.centerY.toFixed(2);

        this.generateFIR();
    }

    handleZPlaneWheel(e) {
        if (!this.dtftResult) return;
        e.preventDefault();

        const scrollDirection = e.deltaY > 0 ? -0.05 : 0.05;
        const newRadius = this.poleSelectionParams.radius + scrollDirection;

        // Clamp radius between 0.1 and 2
        this.poleSelectionParams.radius = Math.max(0.1, Math.min(2, newRadius));

        // Update slider and display
        document.getElementById('poleRadius').value = this.poleSelectionParams.radius;
        document.getElementById('radiusValue').textContent = this.poleSelectionParams.radius.toFixed(2);

        this.generateFIR();
    }

    handleZPlaneDrag(e) {
        // Optional: Add visual feedback for hover
        if (!this.dtftResult) return;
        const canvas = this.zplaneVisualizer.canvas;
        canvas.style.cursor = 'pointer';
    }

    handleConvolutionMouseDown(e) {
        if (!this.selectedRowSignal || !this.firCoefficients) return;
        
        this.isDraggingConvolution = true;
        this.handleConvolutionMouseMove(e);
    }

    handleConvolutionMouseMove(e) {
        if (!this.isDraggingConvolution || !this.selectedRowSignal) return;

        const canvas = this.convolutionVisualizer.canvas;
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;

        // Convert mouse position to percentage of signal
        const percent = Math.max(0, Math.min(100, (mouseX / canvas.offsetWidth) * 100));
        
        this.convolutionParams.position = percent;
        this.updateConvolution();
    }

    handleConvolutionMouseUp(e) {
        this.isDraggingConvolution = false;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dspTool = new DSPLearningTool();
});
