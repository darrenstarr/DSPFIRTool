/**
 * Visualization module for DSP Learning Tool
 */

class Canvas2DVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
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

        const scaleX = this.width / (data.length - 1 || 1);
        const scaleY = (this.height - 20) / 2;

        for (let i = 0; i < data.length; i++) {
            const x = i * scaleX;
            const y = this.height / 2 - data[i] * scaleY;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }

        this.ctx.stroke();
    }

    drawBars(data, options = {}) {
        const color = options.color || '#64b5f6';
        const barWidth = options.barWidth || (this.width / data.length);
        const normalize = options.normalize !== false;

        let scaledData = data;
        if (normalize) {
            const min = Math.min(...data);
            const max = Math.max(...data);
            const range = max - min || 1;
            scaledData = data.map(x => (x - min) / range);
        }

        const maxHeight = this.height - 20;

        for (let i = 0; i < scaledData.length; i++) {
            const x = i * barWidth;
            const height = scaledData[i] * maxHeight;
            const y = this.height - height - 10;

            this.ctx.fillStyle = color;
            this.ctx.fillRect(x, y, barWidth - 1, height);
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
        
        // Draw image scaled to canvas
        const scaleX = this.width / img.width;
        const scaleY = this.height / img.height;
        const scale = Math.min(scaleX, scaleY);
        
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;
        const offsetX = (this.width - scaledWidth) / 2;
        const offsetY = (this.height - scaledHeight) / 2;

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

        return { offsetX, offsetY, scale, scaledWidth, scaledHeight };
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

        // Draw signal
        this.drawSignal(signal, { color, normalize: true });

        // Draw window highlight
        if (windowStart !== undefined || windowEnd !== undefined) {
            const scaleX = this.width / signal.length;
            const x1 = windowStart * scaleX;
            const x2 = windowEnd * scaleX;
            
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

        // Draw selection circle
        if (options.selectedRegion) {
            const { centerX: selCenterX, centerY: selCenterY, radius: selRadius } = options.selectedRegion;
            const screenX = centerX + selCenterX * radius;
            const screenY = centerY - selCenterY * radius;
            const screenRadius = selRadius * radius;

            this.ctx.strokeStyle = '#FFD93D';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(screenX, screenY, screenRadius, 0, 2 * Math.PI);
            this.ctx.stroke();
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

        // Draw line
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();

        const scaleX = this.width / (data.length - 1 || 1);
        const scaleY = this.height * 0.8;

        for (let i = 0; i < data.length; i++) {
            const x = i * scaleX;
            const y = this.height - 20 - data[i] * scaleY;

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
            this.ctx.moveTo(0, this.height - 20);
            this.ctx.lineTo(this.width, this.height - 20);
            this.ctx.stroke();
        }

        // Labels
        this.drawText('Frequency (rad)', this.width - 80, this.height - 5, { font: '10px Arial' });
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

        // Draw line
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();

        const scaleX = this.width / (normalizedPhase.length - 1 || 1);
        const scaleY = this.height * 0.8;

        for (let i = 0; i < normalizedPhase.length; i++) {
            const x = i * scaleX;
            const y = this.height - 20 - normalizedPhase[i] * scaleY;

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
}

// Export
window.Canvas2DVisualizer = Canvas2DVisualizer;
window.ImageVisualizer = ImageVisualizer;
window.SignalVisualizer = SignalVisualizer;
window.ZPlaneVisualizer = ZPlaneVisualizer;
window.FrequencyResponseVisualizer = FrequencyResponseVisualizer;
