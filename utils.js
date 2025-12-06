/**
 * Utility functions for DSP Learning Tool
 */

class ImageProcessor {
    static async loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
            img.src = url;
        });
    }

    static getPixelData(img) {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height);
    }

    static extractChannel(imageData, channel) {
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        const result = new Array(width * height);

        for (let i = 0; i < width * height; i++) {
            const idx = i * 4;
            let value;

            switch (channel) {
                case 'R':
                    value = data[idx];
                    break;
                case 'G':
                    value = data[idx + 1];
                    break;
                case 'B':
                    value = data[idx + 2];
                    break;
                case 'Y': // Luminance: 0.299*R + 0.587*G + 0.114*B
                    value = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
                    break;
                default:
                    value = data[idx];
            }

            result[i] = value / 255.0; // Normalize to [0, 1]
        }

        return result;
    }

    static getRow(channelData, width, height, rowIndex) {
        const start = rowIndex * width;
        const end = start + width;
        return channelData.slice(start, end);
    }
}

class MathUtils {
    static sqrt(x) {
        return Math.sqrt(x);
    }

    static pow(x, p) {
        return Math.pow(x, p);
    }

    static abs(x) {
        return Math.abs(x);
    }

    static cos(x) {
        return Math.cos(x);
    }

    static sin(x) {
        return Math.sin(x);
    }

    static atan2(y, x) {
        return Math.atan2(y, x);
    }

    static exp(x) {
        return Math.exp(x);
    }

    static log10(x) {
        return Math.log10(x);
    }

    static log(x) {
        return Math.log(x);
    }

    static max(...args) {
        return Math.max(...args);
    }

    static min(...args) {
        return Math.min(...args);
    }

    // Complex number operations
    static complexMult(a, b) {
        return {
            real: a.real * b.real - a.imag * b.imag,
            imag: a.real * b.imag + a.imag * b.real
        };
    }

    static complexAdd(a, b) {
        return {
            real: a.real + b.real,
            imag: a.imag + b.imag
        };
    }

    static complexMag(c) {
        return MathUtils.sqrt(c.real * c.real + c.imag * c.imag);
    }

    static complexPhase(c) {
        return MathUtils.atan2(c.imag, c.real);
    }

    // Normalize array to range [min, max]
    static normalize(arr, min = 0, max = 1) {
        const arrMin = Math.min(...arr);
        const arrMax = Math.max(...arr);
        const range = arrMax - arrMin;

        if (range === 0) {
            return arr.map(() => (min + max) / 2);
        }

        return arr.map(x => (x - arrMin) / range * (max - min) + min);
    }

    // Hamming window
    static hamming(N) {
        const window = new Array(N);
        for (let n = 0; n < N; n++) {
            window[n] = 0.54 - 0.46 * Math.cos(2 * Math.PI * n / (N - 1));
        }
        return window;
    }

    // Hann window
    static hann(N) {
        const window = new Array(N);
        for (let n = 0; n < N; n++) {
            window[n] = 0.5 * (1 - Math.cos(2 * Math.PI * n / (N - 1)));
        }
        return window;
    }

    // Convolution
    static convolve(signal, kernel) {
        const result = new Array(signal.length);
        for (let i = 0; i < signal.length; i++) {
            result[i] = 0;
            for (let j = 0; j < kernel.length; j++) {
                if (i - j >= 0) {
                    result[i] += signal[i - j] * kernel[j];
                }
            }
        }
        return result;
    }

    // Zero-centered convolution (for visualization)
    static convolveZeroCentered(signal, kernel) {
        const offset = Math.floor(kernel.length / 2);
        const result = new Array(signal.length);
        
        for (let i = 0; i < signal.length; i++) {
            result[i] = 0;
            for (let j = 0; j < kernel.length; j++) {
                const idx = i - j + offset;
                if (idx >= 0 && idx < signal.length) {
                    result[i] += signal[idx] * kernel[j];
                }
            }
        }
        return result;
    }
}

class ColorUtils {
    static rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }

        return { h: h * 360, s: s * 100, l: l * 100 };
    }

    static getContrastColor(rgb) {
        const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
        return luminance > 0.5 ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
    }

    static interpolateColor(color1, color2, t) {
        return {
            r: Math.round(color1.r + (color2.r - color1.r) * t),
            g: Math.round(color1.g + (color2.g - color1.g) * t),
            b: Math.round(color1.b + (color2.b - color1.b) * t)
        };
    }

    static valueToColor(value, min = 0, max = 1) {
        // Create a color gradient from blue (low) to red (high)
        const normalized = (value - min) / (max - min);
        const hue = (1 - normalized) * 240; // 240 (blue) to 0 (red)
        
        return `hsl(${hue}, 100%, 50%)`;
    }
}

// Export for use in other modules
window.ImageProcessor = ImageProcessor;
window.MathUtils = MathUtils;
window.ColorUtils = ColorUtils;
