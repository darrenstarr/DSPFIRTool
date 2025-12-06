/**
 * Digital Signal Processing algorithms
 */

class SignalProcessor {
    /**
     * Compute Discrete-Time Fourier Transform (DTFT)
     * @param {Array} signal - Input signal
     * @param {number} numFrequencies - Number of frequency bins
     * @returns {Object} - { frequencies, magnitude, phase, real, imag }
     */
    static dtft(signal, numFrequencies = 512) {
        const N = signal.length;
        const frequencies = new Array(numFrequencies);
        const magnitude = new Array(numFrequencies);
        const phase = new Array(numFrequencies);
        const real = new Array(numFrequencies);
        const imag = new Array(numFrequencies);

        for (let k = 0; k < numFrequencies; k++) {
            // Frequency from -π to π
            const omega = (-Math.PI + (2 * Math.PI * k) / numFrequencies);
            frequencies[k] = omega;

            let realPart = 0;
            let imagPart = 0;

            for (let n = 0; n < N; n++) {
                const angle = -omega * n;
                realPart += signal[n] * Math.cos(angle);
                imagPart += signal[n] * Math.sin(angle);
            }

            real[k] = realPart;
            imag[k] = imagPart;
            magnitude[k] = Math.sqrt(realPart * realPart + imagPart * imagPart);
            phase[k] = Math.atan2(imagPart, realPart);
        }

        return { frequencies, magnitude, phase, real, imag };
    }

    /**
     * Find peaks in magnitude spectrum
     * @param {Array} magnitude - Magnitude spectrum
     * @param {number} threshold - Threshold for peak detection
     * @returns {Array} - Indices of peaks
     */
    static findPeaks(magnitude, threshold = 0.3) {
        const peaks = [];
        const maxMag = Math.max(...magnitude);
        const normalizedThreshold = threshold * maxMag;

        for (let i = 1; i < magnitude.length - 1; i++) {
            if (magnitude[i] > magnitude[i - 1] &&
                magnitude[i] > magnitude[i + 1] &&
                magnitude[i] > normalizedThreshold) {
                peaks.push(i);
            }
        }

        return peaks;
    }

    /**
     * Estimate poles and zeros from signal
     * Uses simple peak detection in frequency domain
     * @param {Array} signal - Input signal
     * @returns {Object} - { poles, zeros, magnitudeDb }
     */
    static estimatePolesZeros(signal) {
        const dtftResult = this.dtft(signal, 512);
        const magnitudeDb = dtftResult.magnitude.map(m => 20 * Math.log10(Math.max(m, 1e-10)));
        
        // Detect peaks (potential pole regions)
        const peaks = this.findPeaks(dtftResult.magnitude, 0.2);
        
        // Convert frequency domain to Z-plane representation
        const poles = [];
        const zeros = [];

        // Normalize frequencies to Z-plane
        for (let i = 0; i < dtftResult.frequencies.length; i++) {
            const omega = dtftResult.frequencies[i];
            // Z = e^(j*omega) on unit circle
            const z = {
                real: Math.cos(omega),
                imag: Math.sin(omega),
                magnitude: dtftResult.magnitude[i],
                phase: dtftResult.phase[i],
                freqIndex: i
            };

            // Mark as potential pole location if magnitude is high
            if (dtftResult.magnitude[i] > 0.15 * Math.max(...dtftResult.magnitude)) {
                z.isPole = true;
            }
        }

        return {
            poles,
            zeros,
            magnitudeDb,
            frequencies: dtftResult.frequencies,
            magnitude: dtftResult.magnitude,
            phase: dtftResult.phase,
            zPoints: dtftResult.frequencies.map((omega, i) => ({
                real: Math.cos(omega),
                imag: Math.sin(omega),
                magnitude: dtftResult.magnitude[i],
                freqIndex: i
            }))
        };
    }

    /**
     * Extract poles and zeros from DTFT magnitude response
     * Poles are peaks, zeros are valleys
     * @param {Array} magnitude - DTFT magnitude response
     * @returns {Object} - { poles: [], zeros: [] }
     */
    static extractPolesZeros(magnitude) {
        const poles = [];
        const zeros = [];
        const maxMag = Math.max(...magnitude);
        const minMag = Math.min(...magnitude);
        const range = maxMag - minMag || 1;
        const threshold = minMag + range * 0.3; // Threshold for peak detection

        // Find peaks (poles) and valleys (zeros)
        for (let i = 1; i < magnitude.length - 1; i++) {
            const prev = magnitude[i - 1];
            const curr = magnitude[i];
            const next = magnitude[i + 1];

            // Peak detection (pole)
            if (curr > prev && curr > next && curr > threshold) {
                poles.push({ freqIndex: i, magnitude: curr });
            }
            // Valley detection (zero)
            else if (curr < prev && curr < next && curr < threshold) {
                zeros.push({ freqIndex: i, magnitude: curr });
            }
        }

        return { poles, zeros };
    }

    /**
     * Generate FIR filter coefficients based on selected poles/zeros
     * @param {Array} selectedFrequencies - Selected frequency indices
     * @param {number} filterLength - Length of FIR filter
     * @returns {Array} - FIR coefficients
     */
    static generateFIRFromSelection(selectedFrequencies, filterLength = 31) {
        const coefficients = new Array(filterLength).fill(0);
        
        if (selectedFrequencies.length === 0) {
            coefficients[Math.floor(filterLength / 2)] = 1; // Identity filter
            return coefficients;
        }

        // Create a window function
        const window = MathUtils.hamming(filterLength);

        // Generate impulse response by inverse DTFT
        for (let n = 0; n < filterLength; n++) {
            let value = 0;
            const nCenter = n - Math.floor(filterLength / 2);

            for (const freqIdx of selectedFrequencies) {
                // Map frequency index to normalized frequency [-π, π]
                const omega = (-Math.PI + (2 * Math.PI * freqIdx) / 512);
                value += Math.cos(omega * nCenter);
            }

            coefficients[n] = (value / selectedFrequencies.length) * window[n];
        }

        // Normalize
        const sum = coefficients.reduce((a, b) => a + Math.abs(b), 0);
        if (sum > 0) {
            return coefficients.map(c => c / sum);
        }

        return coefficients;
    }

    /**
     * Advanced FIR generation using windowing and frequency selection
     * @param {Object} selectionParams - {centerX, centerY, radius, zPoints}
     * @param {number} filterLength - Length of FIR filter
     * @returns {Array} - FIR coefficients
     */
    static generateAdvancedFIR(selectionParams, filterLength = 31) {
        const { centerX, centerY, radius, zPoints } = selectionParams;
        
        // Select Z-plane points within radius
        const selectedPoints = [];
        
        for (let i = 0; i < zPoints.length; i++) {
            const point = zPoints[i];
            const dx = point.real - centerX;
            const dy = point.imag - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < radius) {
                selectedPoints.push(point.freqIndex);
            }
        }

        return this.generateFIRFromSelection(selectedPoints, filterLength);
    }

    /**
     * Apply FIR filter to signal (sliding window)
     * @param {Array} signal - Input signal
     * @param {Array} filterCoefficients - FIR coefficients
     * @param {number} windowStart - Start position for convolution
     * @param {number} windowEnd - End position for convolution
     * @returns {Array} - Filtered signal
     */
    static applyFIRWindow(signal, filterCoefficients, windowStart = 0, windowEnd = null) {
        if (windowEnd === null) {
            windowEnd = signal.length;
        }

        const result = signal.map(x => x); // Copy original signal

        const M = filterCoefficients.length;
        const offset = Math.floor(M / 2);

        for (let n = windowStart; n < windowEnd && n < signal.length; n++) {
            result[n] = 0;
            for (let m = 0; m < M; m++) {
                const idx = n - m + offset;
                if (idx >= 0 && idx < signal.length) {
                    result[n] += signal[idx] * filterCoefficients[m];
                }
            }
        }

        return result;
    }

    /**
     * Compute frequency response of FIR filter
     * @param {Array} coefficients - FIR coefficients
     * @param {number} numPoints - Number of frequency points
     * @returns {Object} - {frequencies, magnitude, phase}
     */
    static frequencyResponse(coefficients, numPoints = 512) {
        const frequencies = new Array(numPoints);
        const magnitude = new Array(numPoints);
        const phase = new Array(numPoints);

        const M = coefficients.length;
        const offset = Math.floor(M / 2);

        for (let k = 0; k < numPoints; k++) {
            const omega = (-Math.PI + (2 * Math.PI * k) / numPoints);
            frequencies[k] = omega;

            let realPart = 0;
            let imagPart = 0;

            for (let n = 0; n < M; n++) {
                const angle = omega * (n - offset);
                realPart += coefficients[n] * Math.cos(angle);
                imagPart += coefficients[n] * Math.sin(angle);
            }

            magnitude[k] = Math.sqrt(realPart * realPart + imagPart * imagPart);
            phase[k] = Math.atan2(imagPart, realPart);
        }

        return { frequencies, magnitude, phase };
    }

    /**
     * Decimate signal (downsample)
     * @param {Array} signal - Input signal
     * @param {number} factor - Decimation factor
     * @returns {Array} - Decimated signal
     */
    static decimate(signal, factor) {
        const result = [];
        for (let i = 0; i < signal.length; i += factor) {
            result.push(signal[i]);
        }
        return result;
    }

    /**
     * Interpolate signal (upsample)
     * @param {Array} signal - Input signal
     * @param {number} factor - Interpolation factor
     * @returns {Array} - Interpolated signal
     */
    static interpolate(signal, factor) {
        const result = new Array(signal.length * factor);
        
        for (let i = 0; i < signal.length; i++) {
            result[i * factor] = signal[i];
            
            // Linear interpolation
            if (i < signal.length - 1) {
                for (let j = 1; j < factor; j++) {
                    result[i * factor + j] = signal[i] + 
                        (signal[i + 1] - signal[i]) * (j / factor);
                }
            }
        }
        
        return result.slice(0, signal.length * factor - (factor - 1));
    }
}

// Export
window.SignalProcessor = SignalProcessor;
