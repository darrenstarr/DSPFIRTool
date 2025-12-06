/**
 * Visualization module for DSP Learning Tool
 */

class Canvas2DVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
    }

    resizeCanvas() {
        this.width = this.canvas.offsetWidth;
        this.height = this.canvas.offsetHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    clear(color = '#1a1a1a') {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    drawGrid(options = {}) {
        const gridColor = options.gridColor || '#333333';
        const gridSpacing = options.gridSpacing || 50;
        const lineWidth = options.lineWidth || 0.5;

        this.ctx.strokeStyle = gridColor;
        this.ctx.lineWidth = lineWidth;

        // Vertical lines
        for (let x = 0; x < this.width; x += gridSpacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y < this.height; y += gridSpacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }

    drawAxes(options = {}) {
        const axisColor = options.axisColor || '#666666';
        const lineWidth = options.lineWidth || 2;

        this.ctx.strokeStyle = axisColor;
        this.ctx.lineWidth = lineWidth;

        // X axis
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height / 2);
        this.ctx.lineTo(this.width, this.height / 2);
        this.ctx.stroke();

        // Y axis
        this.ctx.beginPath();
        this.ctx.moveTo(this.width / 2, 0);
        this.ctx.lineTo(this.width / 2, this.height);
        this.ctx.stroke();
    }

    drawLine(points, options = {}) {
        const color = options.color || '#64b5f6';
        const lineWidth = options.lineWidth || 2;
        const scale = options.scale || 1.0;
        const offsetX = options.offsetX || 0;
        const offsetY = options.offsetY || 0;

        if (points.length < 2) return;

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.beginPath();

        for (let i = 0; i < points.length; i++) {
            const x = i * scale + offsetX;
            const y = this.height / 2 - points[i] * (this.height / 2 - 10) + offsetY;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }

        this.ctx.stroke();
    }

    drawSignal(signal, options = {}) {
        const color = options.color || '#64b5f6';
        const lineWidth = options.lineWidth || 1.5;
        const normalize = options.normalize !== false;

        let data = signal;
        if (normalize) {
            const min = Math.min(...signal);
            const max = Math.max(...signal);
            const range = max - min || 1;
            data = signal.map(x => (x - min) / range * 2 - 1);
        }

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.beginPath();

        const paddingH = 0;
        const paddingV = this.height * 0.125;
        const usableWidth = this.width - paddingH * 2;
        const usableHeight = this.height * 0.75;
        const centerY = paddingV + usableHeight / 2;
        const scaleX = usableWidth / (data.length - 1 || 1);
        const scaleY = usableHeight / 2;

        for (let i = 0; i < data.length; i++) {
            const x = paddingH + i * scaleX;
            const y = centerY - data[i] * scaleY;
            const clampedY = Math.max(paddingV, Math.min(y, paddingV + usableHeight));

            if (i === 0) {
                this.ctx.moveTo(x, clampedY);
            } else {
                this.ctx.lineTo(x, clampedY);
            }
        }

        this.ctx.stroke();
    }

    drawBars(data, options = {}) {
        // Force complete canvas clear by resetting dimensions
        this.canvas.width = this.canvas.width;
        
        const color = options.color || '#64b5f6';
        const normalize = options.normalize !== false;

        let scaledData = data;
        if (normalize) {
            const min = Math.min(...data);
            const max = Math.max(...data);
            const range = max - min || 1;
            scaledData = data.map(x => (x - min) / range);
        }

        const padding = 10;
        const usableWidth = this.width - padding * 2;
        const usableHeight = this.height - padding * 2;
        const barWidth = usableWidth / data.length;
        const labelHeight = 20;
        const availableHeight = usableHeight - labelHeight;

        // Paint entire bar area black to ensure clean slate
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(padding, padding, usableWidth, usableHeight);

        for (let i = 0; i < scaledData.length; i++) {
            const x = padding + i * barWidth;
            const height = scaledData[i] * availableHeight;
            const y = this.height - padding - labelHeight - height;

            this.ctx.fillStyle = color;
            this.ctx.fillRect(x, y, barWidth - 1, height);

            // Draw coefficient value as label below bar
            const value = data[i].toFixed(3);
            this.ctx.fillStyle = '#AAAAAA';
            this.ctx.font = '9px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(value, x + barWidth / 2, this.height - padding - 5);
        }
    }

    drawCircle(x, y, radius, options = {}) {
        const fillColor = options.fillColor || '#64b5f6';
        const strokeColor = options.strokeColor || '#90caf9';
        const lineWidth = options.lineWidth || 1;
        const fill = options.fill !== false;
        const stroke = options.stroke !== false;

        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);

        if (fill) {
            this.ctx.fillStyle = fillColor;
            this.ctx.fill();
        }

        if (stroke) {
            this.ctx.strokeStyle = strokeColor;
            this.ctx.lineWidth = lineWidth;
            this.ctx.stroke();
        }
    }

    drawRect(x, y, width, height, options = {}) {
        const fillColor = options.fillColor || '#64b5f6';
        const strokeColor = options.strokeColor || '#90caf9';
        const lineWidth = options.lineWidth || 1;
        const fill = options.fill || false;
        const stroke = options.stroke !== false;

        if (fill) {
            this.ctx.fillStyle = fillColor;
            this.ctx.fillRect(x, y, width, height);
        }

        if (stroke) {
            this.ctx.strokeStyle = strokeColor;
            this.ctx.lineWidth = lineWidth;
            this.ctx.strokeRect(x, y, width, height);
        }
    }

    drawText(text, x, y, options = {}) {
        const font = options.font || '12px Arial';
        const color = options.color || '#e0e0e0';
        const align = options.align || 'left';
        const baseline = options.baseline || 'top';

        this.ctx.font = font;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = baseline;
        this.ctx.fillText(text, x, y);
    }

    drawImage(img) {
        this.ctx.drawImage(img, 0, 0, this.width, this.height);
    }
}

class ImageVisualizer extends Canvas2DVisualizer {
    drawImageWithOverlay(img, options = {}) {
        this.clear();
        
        // Calculate scaling to maintain aspect ratio while filling canvas
        const imgAspect = img.width / img.height;
        const canvasAspect = this.width / this.height;
        
        let scaledWidth, scaledHeight;
        if (imgAspect > canvasAspect) {
            // Image is wider - fit to height
            scaledHeight = this.height;
            scaledWidth = scaledHeight * imgAspect;
        } else {
            // Image is taller - fit to width
            scaledWidth = this.width;
            scaledHeight = scaledWidth / imgAspect;
        }
        
        const offsetX = (this.width - scaledWidth) / 2;
        const offsetY = (this.height - scaledHeight) / 2;

        // Draw original image
        this.ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);

        // Draw selection overlay
        if (options.selectedRow !== undefined) {
            const rowY = offsetY + (options.selectedRow * scaledHeight) / img.height;
            this.ctx.strokeStyle = '#FF6B6B';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(0, rowY);
            this.ctx.lineTo(this.width, rowY);
            this.ctx.stroke();
        }

        // Draw cursor line
        if (options.cursorY !== undefined) {
            this.ctx.strokeStyle = '#FFD93D';
            this.ctx.lineWidth = 1;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(0, options.cursorY);
            this.ctx.lineTo(this.width, options.cursorY);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }

        return { offsetX, offsetY, scaledWidth, scaledHeight };
    }
}

class SignalVisualizer extends Canvas2DVisualizer {
    drawSignalWithWindow(signal, options = {}) {
        this.clear();

        const showGrid = options.showGrid !== false;
        const showAxes = options.showAxes !== false;
        const color = options.color || '#64b5f6';
        const windowStart = options.windowStart || 0;
        const windowEnd = options.windowEnd || signal.length;

        if (showGrid) this.drawGrid();
        if (showAxes) this.drawAxes();

        // Normalize signal
        const min = Math.min(...signal);
        const max = Math.max(...signal);
        const range = max - min || 1;
        const normalized = signal.map(x => (x - min) / range * 2 - 1);

        // Draw signal with proper scaling
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();

        const padding = 10;
        const usableWidth = this.width - padding * 2;
        const usableHeight = this.height - padding * 2;
        const scaleX = usableWidth / (normalized.length - 1 || 1);
        const scaleY = usableHeight / 2;

        for (let i = 0; i < normalized.length; i++) {
            const x = padding + i * scaleX;
            const y = this.height / 2 - normalized[i] * scaleY;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();

        // Draw window highlight
        if (windowStart !== undefined || windowEnd !== undefined) {
            const x1 = padding + windowStart * scaleX;
            const x2 = padding + windowEnd * scaleX;
            
            this.ctx.fillStyle = 'rgba(100, 181, 246, 0.2)';
            this.ctx.fillRect(x1, 0, x2 - x1, this.height);
        }

        // Draw labels
        this.drawText('Time', this.width - 50, this.height - 20, { font: '10px Arial' });
        this.drawText('Amplitude', 5, 5, { font: '10px Arial' });
    }
}

class ZPlaneVisualizer extends Canvas2DVisualizer {
    drawZPlane(zPoints, options = {}) {
        this.clear();

        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const radius = Math.min(this.width, this.height) / 2 - 30;

        // Draw unit circle
        this.ctx.strokeStyle = '#666666';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        this.ctx.stroke();

        // Draw axes
        this.ctx.strokeStyle = '#555555';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX - radius - 10, centerY);
        this.ctx.lineTo(centerX + radius + 10, centerY);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, centerY - radius - 10);
        this.ctx.lineTo(centerX, centerY + radius + 10);
        this.ctx.stroke();

        // Draw grid
        for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 8) {
            const x1 = centerX + Math.cos(angle) * radius;
            const y1 = centerY - Math.sin(angle) * radius;
            this.drawCircle(x1, y1, 2, { fillColor: '#444444', stroke: false });
        }

        // Draw Z-plane points
        for (let i = 0; i < zPoints.length; i++) {
            const point = zPoints[i];
            const x = centerX + point.real * radius;
            const y = centerY - point.imag * radius;

            // Color by magnitude
            const normalizedMag = Math.min(point.magnitude / 0.3, 1);
            const hue = (1 - normalizedMag) * 240; // Blue to red
            const color = `hsl(${hue}, 100%, 50%)`;

            this.drawCircle(x, y, 2, { 
                fillColor: color, 
                stroke: false 
            });
        }

        // Draw selection circle and bounds
        if (options.selectedRegion) {
            const { centerX: selCenterX, centerY: selCenterY, radius: selRadius } = options.selectedRegion;
            const screenX = centerX + selCenterX * radius;
            const screenY = centerY - selCenterY * radius;
            const screenRadius = selRadius * radius;

            // Only draw if the circle is within reasonable bounds
            if (screenX + screenRadius > 0 && screenX - screenRadius < this.width &&
                screenY + screenRadius > 0 && screenY - screenRadius < this.height) {
                
                // Main selection circle (solid yellow)
                this.ctx.strokeStyle = '#FFD93D';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, screenRadius, 0, 2 * Math.PI);
                this.ctx.stroke();

                // Semi-transparent fill to show selected area
                this.ctx.fillStyle = 'rgba(255, 217, 61, 0.08)';
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, screenRadius, 0, 2 * Math.PI);
                this.ctx.fill();

                // Draw center point
                this.ctx.fillStyle = '#FFD93D';
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, 4, 0, 2 * Math.PI);
                this.ctx.fill();

                // Draw bounding box around the circle
                const boxLeft = screenX - screenRadius;
                const boxRight = screenX + screenRadius;
                const boxTop = screenY - screenRadius;
                const boxBottom = screenY + screenRadius;

                this.ctx.strokeStyle = 'rgba(255, 217, 61, 0.5)';
                this.ctx.lineWidth = 1;
                this.ctx.setLineDash([4, 4]);
                this.ctx.strokeRect(boxLeft, boxTop, screenRadius * 2, screenRadius * 2);
                this.ctx.setLineDash([]);

                // Label with bounds
                const boundsText = `Center: (${selCenterX.toFixed(2)}, ${selCenterY.toFixed(2)}) Radius: ${selRadius.toFixed(2)}`;
                this.drawText(boundsText, screenX, screenY + screenRadius + 20, { 
                    font: '9px Arial', 
                    color: '#FFD93D',
                    textAlign: 'center'
                });
            }
        }

        // Labels
        this.drawText('Re', centerX + radius + 5, centerY - 10, { font: '12px Arial' });
        this.drawText('Im', centerX + 5, centerY - radius - 5, { font: '12px Arial' });
    }
}

class FrequencyResponseVisualizer extends Canvas2DVisualizer {
    drawMagnitudeResponse(frequencies, magnitude, options = {}) {
        this.clear();

        const showGrid = options.showGrid !== false;
        const showAxes = options.showAxes !== false;
        const useDb = options.useDb !== false;
        const color = options.color || '#64b5f6';

        if (showGrid) this.drawGrid();

        // Prepare data
        let data = magnitude;
        if (useDb) {
            data = magnitude.map(m => 20 * Math.log10(Math.max(m, 1e-10)));
            const minDb = Math.min(...data);
            const maxDb = Math.max(...data);
            const range = maxDb - minDb || 1;
            data = data.map(d => (d - minDb) / range);
        } else {
            const min = Math.min(...magnitude);
            const max = Math.max(...magnitude);
            const range = max - min || 1;
            data = magnitude.map(m => (m - min) / range);
        }

        const padding = 10;
        const usableWidth = this.width - padding * 2;
        const usableHeight = this.height - padding * 2;
        const scaleX = usableWidth / (data.length - 1 || 1);
        const scaleY = usableHeight;

        // Draw line with proper scaling to fill canvas
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();

        for (let i = 0; i < data.length; i++) {
            const x = padding + i * scaleX;
            const y = this.height - padding - data[i] * scaleY;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }

        this.ctx.stroke();

        // Draw axes
        if (showAxes) {
            this.ctx.strokeStyle = '#666666';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(padding, this.height - padding);
            this.ctx.lineTo(this.width - padding, this.height - padding);
            this.ctx.stroke();
        }

        // Labels
        this.drawText('Frequency (rad)', this.width - 100, this.height - 5, { font: '10px Arial' });
        this.drawText(useDb ? 'Magnitude (dB)' : 'Magnitude', 5, 5, { font: '10px Arial' });
    }

    drawPhaseResponse(frequencies, phase, options = {}) {
        this.clear();

        const showGrid = options.showGrid !== false;
        const color = options.color || '#6BFF64';

        if (showGrid) this.drawGrid();

        // Normalize phase to [-π, π]
        const normalizedPhase = phase.map(p => {
            let ph = p;
            while (ph > Math.PI) ph -= 2 * Math.PI;
            while (ph < -Math.PI) ph += 2 * Math.PI;
            return (ph + Math.PI) / (2 * Math.PI);
        });

        // Draw line with proper scaling
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();

        const padding = 10;
        const usableWidth = this.width - padding * 2;
        const usableHeight = this.height - padding * 2;
        const scaleX = usableWidth / (normalizedPhase.length - 1 || 1);
        const scaleY = usableHeight;

        for (let i = 0; i < normalizedPhase.length; i++) {
            const x = padding + i * scaleX;
            const y = this.height - padding - normalizedPhase[i] * scaleY;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }

        this.ctx.stroke();

        // Labels
        this.drawText('Phase', 5, 5, { font: '10px Arial' });
    }

    drawFIRFrequencyResponse(frequencies, magnitude, phase, options = {}) {
        // Ensure canvas has proper dimensions
        if (this.canvas.width === 0 || this.canvas.height === 0) {
            this.width = this.canvas.offsetWidth;
            this.height = this.canvas.offsetHeight;
            this.canvas.width = this.width;
            this.canvas.height = this.height;
        }
        
        this.clear();

        const showGrid = options.showGrid !== false;
        const useDb = options.useDb !== false;
        const color = options.color || '#FFD93D';

        if (showGrid) this.drawGrid();

        // Prepare magnitude data
        let data = magnitude;
        if (useDb) {
            data = magnitude.map(m => 20 * Math.log10(Math.max(m, 1e-10)));
            const minDb = Math.min(...data);
            const maxDb = Math.max(...data);
            const range = maxDb - minDb || 1;
            data = data.map(d => (d - minDb) / range);
        } else {
            const min = Math.min(...magnitude);
            const max = Math.max(...magnitude);
            const range = max - min || 1;
            data = magnitude.map(m => (m - min) / range);
        }

        const padding = 40;
        const usableWidth = this.width - padding - 10;
        const usableHeight = this.height - padding - 10;

        // Draw axes
        this.ctx.strokeStyle = '#888888';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        // Y-axis
        this.ctx.moveTo(padding, 10);
        this.ctx.lineTo(padding, this.height - padding);
        // X-axis
        this.ctx.moveTo(padding, this.height - padding);
        this.ctx.lineTo(this.width - 10, this.height - padding);
        this.ctx.stroke();

        // Draw magnitude response
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();

        const scaleX = usableWidth / (data.length - 1 || 1);
        const scaleY = usableHeight;

        for (let i = 0; i < data.length; i++) {
            const x = padding + i * scaleX;
            const y = this.height - padding - data[i] * scaleY;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();

        // Draw axis labels and tick marks
        this.ctx.fillStyle = '#CCCCCC';
        this.ctx.font = '11px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'top';

        // X-axis labels (frequency in radians)
        const freqLabels = ['-π', '-π/2', '0', 'π/2', 'π'];
        const freqPositions = [0, 0.25, 0.5, 0.75, 1.0];

        for (let i = 0; i < freqLabels.length; i++) {
            const pos = freqPositions[i];
            const x = padding + pos * usableWidth;
            this.ctx.fillText(freqLabels[i], x, this.height - padding + 8);

            // Tick mark
            this.ctx.strokeStyle = '#666666';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.height - padding);
            this.ctx.lineTo(x, this.height - padding + 4);
            this.ctx.stroke();
        }

        // Y-axis label
        this.ctx.save();
        this.ctx.translate(10, this.height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#CCCCCC';
        this.ctx.font = '11px Arial';
        this.ctx.fillText(useDb ? 'Magnitude (dB)' : 'Magnitude', 0, 0);
        this.ctx.restore();

        // X-axis label
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#CCCCCC';
        this.ctx.font = '11px Arial';
        this.ctx.fillText('Frequency (radians)', this.width / 2, this.height - 8);

        // Title
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = color;
        this.ctx.font = 'bold 12px Arial';
        this.ctx.fillText('FIR Filter Frequency Response', this.width / 2, 15);
    }
}

class MagnifiedConvolutionVisualizer extends Canvas2DVisualizer {
    drawMagnifiedConvolution(options = {}) {
        const {
            selectedRowSignal = [],
            convolutionResult = [],
            firCoefficients = [],
            windowStart = 0,
            windowEnd = 0,
            magnificationFactor = 3
        } = options;

        this.clear();

        if (!selectedRowSignal.length || !firCoefficients.length) return;

        const filterLen = firCoefficients.length;
        const visibleWidth = filterLen * magnificationFactor;
        
        // Calculate which part of the signal to show (centered on window)
        const windowCenter = Math.floor((windowStart + windowEnd) / 2);
        const halfVisible = Math.floor(visibleWidth / 2);
        const startIdx = Math.max(0, windowCenter - halfVisible);
        const endIdx = Math.min(selectedRowSignal.length, windowCenter + halfVisible);

        // Calculate scaling
        const dataLen = endIdx - startIdx;
        const scaleX = dataLen > 0 ? this.width / dataLen : 1;
        const centerY = this.height / 2;
        const scaleY = (this.height - 20) / 2;

        // Draw background regions
        const windowRelStart = windowStart - startIdx;
        const windowRelEnd = windowEnd - startIdx;

        // Filtered region (left)
        if (windowRelStart > 0) {
            this.ctx.fillStyle = 'rgba(100, 181, 246, 0.1)';
            this.ctx.fillRect(0, 0, windowRelStart * scaleX, this.height);
        }

        // Window region (active)
        if (windowRelEnd > windowRelStart) {
            this.ctx.fillStyle = 'rgba(107, 255, 100, 0.15)';
            this.ctx.fillRect(Math.max(0, windowRelStart * scaleX), 0, 
                Math.max(0, (windowRelEnd - windowRelStart) * scaleX), this.height);
        }

        // Unfiltered region (right)
        if (windowRelEnd < dataLen) {
            this.ctx.fillStyle = 'rgba(200, 100, 100, 0.1)';
            this.ctx.fillRect(windowRelEnd * scaleX, 0, this.width - windowRelEnd * scaleX, this.height);
        }

        // Draw the convolved signal
        this.ctx.strokeStyle = '#64B5F6';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        for (let i = 0; i < dataLen; i++) {
            const idx = startIdx + i;
            if (idx < convolutionResult.length) {
                const x = i * scaleX;
                const y = centerY - convolutionResult[idx] * scaleY;
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
        }
        this.ctx.stroke();

        // Draw the filter shape overlaid for comparison
        // Normalize filter coefficients
        const maxCoeff = Math.max(...firCoefficients.map(c => Math.abs(c)));
        const normalizedCoeffs = firCoefficients.map(c => c / (maxCoeff || 1));

        // Draw filter coefficients centered at window
        this.ctx.strokeStyle = '#FFD93D';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();

        // Center the filter visualization at the window position
        const filterStart = windowStart + Math.floor(filterLen / 2);
        const filterRelStart = filterStart - startIdx;

        for (let i = 0; i < filterLen; i++) {
            const relIdx = filterRelStart - Math.floor(filterLen / 2) + i;
            if (relIdx >= 0 && relIdx <= dataLen) {
                const x = relIdx * scaleX;
                const y = centerY - normalizedCoeffs[i] * scaleY * 0.8; // Scale down to 80% for visibility
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
        }
        this.ctx.stroke();

        // Draw center line
        this.ctx.strokeStyle = '#666666';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(0, centerY);
        this.ctx.lineTo(this.width, centerY);
        this.ctx.stroke();

        // Draw legend
        this.ctx.fillStyle = '#CCCCCC';
        this.ctx.font = '11px Arial';
        this.ctx.fillText('Signal', 10, 15);
        this.ctx.fillStyle = '#FFD93D';
        this.ctx.fillText('Filter Shape', 10, 28);
    }
}

class PolesZerosLineVisualizer extends Canvas2DVisualizer {
    drawPolesZerosLine(frequencies, polesZeros, options = {}) {
        this.clear();

        const showGrid = options.showGrid !== false;
        const padding = 50;
        const polesLineY = this.height * 0.35;
        const zerosLineY = this.height * 0.65;
        const usableWidth = this.width - padding * 2;

        if (showGrid) this.drawGrid();

        // Draw poles line (top)
        this.ctx.strokeStyle = '#FF6B6B';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(padding, polesLineY);
        this.ctx.lineTo(this.width - padding, polesLineY);
        this.ctx.stroke();

        // Draw zeros line (bottom)
        this.ctx.strokeStyle = '#4ECDC4';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(padding, zerosLineY);
        this.ctx.lineTo(this.width - padding, zerosLineY);
        this.ctx.stroke();

        // Draw frequency markers on poles line
        this.ctx.strokeStyle = '#444444';
        this.ctx.lineWidth = 1;
        this.ctx.fillStyle = '#888888';
        this.ctx.font = '9px Arial';
        this.ctx.textAlign = 'center';

        const freqLabels = ['-π', '-π/2', '0', 'π/2', 'π'];
        const freqPositions = [0, 0.25, 0.5, 0.75, 1];

        for (let i = 0; i < freqPositions.length; i++) {
            const x = padding + freqPositions[i] * usableWidth;
            // Tick mark on poles line
            this.ctx.beginPath();
            this.ctx.moveTo(x, polesLineY - 5);
            this.ctx.lineTo(x, polesLineY + 5);
            this.ctx.stroke();
            // Label
            this.ctx.fillText(freqLabels[i], x, polesLineY - 12);
        }

        // Draw poles as dots on poles line
        if (polesZeros && polesZeros.poles && polesZeros.poles.length > 0) {
            this.ctx.fillStyle = '#FF6B6B';

            for (const pole of polesZeros.poles) {
                const x = padding + (pole.freqIndex / frequencies.length) * usableWidth;

                // Dot on poles line
                this.ctx.beginPath();
                this.ctx.arc(x, polesLineY, 4, 0, 2 * Math.PI);
                this.ctx.fill();
            }
        }

        // Draw zeros as X marks on zeros line
        if (polesZeros && polesZeros.zeros && polesZeros.zeros.length > 0) {
            this.ctx.strokeStyle = '#4ECDC4';
            this.ctx.lineWidth = 2;

            for (const zero of polesZeros.zeros) {
                const x = padding + (zero.freqIndex / frequencies.length) * usableWidth;
                const size = 5;

                // X mark on zeros line
                this.ctx.beginPath();
                this.ctx.moveTo(x - size, zerosLineY - size);
                this.ctx.lineTo(x + size, zerosLineY + size);
                this.ctx.stroke();
                this.ctx.beginPath();
                this.ctx.moveTo(x + size, zerosLineY - size);
                this.ctx.lineTo(x - size, zerosLineY + size);
                this.ctx.stroke();
            }
        }

        // Legend
        this.ctx.fillStyle = '#FF6B6B';
        this.ctx.beginPath();
        this.ctx.arc(padding + 10, 15, 3, 0, 2 * Math.PI);
        this.ctx.fill();
        this.drawText('Poles', padding + 18, 19, { font: '10px Arial', color: '#FF6B6B' });

        this.ctx.strokeStyle = '#4ECDC4';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(padding + 80, 12);
        this.ctx.lineTo(padding + 87, 19);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.moveTo(padding + 87, 12);
        this.ctx.lineTo(padding + 80, 19);
        this.ctx.stroke();
        this.drawText('Zeros', padding + 95, 19, { font: '10px Arial', color: '#4ECDC4' });

        // Title
        this.drawText('Poles & Zeros (Frequency Domain)', this.width / 2, this.height - 10, { font: '11px Arial', color: '#CCCCCC', textAlign: 'center' });
    }
}

// Export
window.Canvas2DVisualizer = Canvas2DVisualizer;
window.ImageVisualizer = ImageVisualizer;
window.SignalVisualizer = SignalVisualizer;
window.ZPlaneVisualizer = ZPlaneVisualizer;
window.FrequencyResponseVisualizer = FrequencyResponseVisualizer;
window.MagnifiedConvolutionVisualizer = MagnifiedConvolutionVisualizer;

