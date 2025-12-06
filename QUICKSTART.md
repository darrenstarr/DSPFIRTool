# Quick Start Guide - DSP Learning Tool

## Getting Started in 5 Minutes

### Step 1: Load an Image
1. Click **"Load Default (Pillars)"** button to load the default Pillars of Creation image
2. The image will be displayed in the top-left canvas area

### Step 2: Select a Row
1. Move your mouse over the image - you'll see a yellow dashed cursor line
2. Click on any row you want to analyze
3. The selected row will be highlighted in red
4. The row information will update at the top of the control panel

### Step 3: Choose Analysis Channel
Click one of the channel buttons:
- **Red (R)**: Red channel
- **Green (G)**: Green channel  
- **Blue (B)**: Blue channel
- **Luminance (Y)**: Overall brightness (recommended for beginners)

### Step 4: Observe the Analysis
The tool automatically computes and displays:
- **Signal Canvas**: Your selected row as a 1D signal
- **Z-Plane Canvas**: Poles and zeros representation
- **Frequency Response**: Magnitude spectrum of the signal

### Step 5: Interactive Filtering
1. Drag the three sliders to move and resize the selection circle in the Z-plane:
   - **Pole Selection Radius**: How big the selection region is
   - **Pole X/Y Position**: Where the selection is centered

2. Click **"Generate FIR Coefficients"** to create a filter based on your selection

### Step 6: View Filtered Result
1. The **Convolution Canvas** shows your signal after filtering
2. Drag the sliders to:
   - **Convolution Window Position**: Move the filter left/right
   - **Window Width**: Make the filtered region wider/narrower
3. Watch the output update in real-time!

## What Each Canvas Shows

| Canvas | What It Shows |
|--------|--------------|
| Image with Row Selection | Your loaded image with selected row highlighted |
| Selected Row Signal | The brightness values of your selected row |
| Z-Plane (Poles/Zeros) | Frequency domain representation on unit circle |
| Frequency Response | How strong each frequency component is |
| FIR Convolved Signal | Your signal after the filter is applied |
| FIR Coefficients | The filter weights used for processing |

## Learning Path

### Beginner
1. Load image → Select row → Choose luminance channel
2. Observe the signal in the signal canvas
3. Look at the frequency response to understand frequency content

### Intermediate
1. Create different pole selections (move the circle around)
2. Generate FIR filters from different selections
3. Compare how different filter positions affect the output

### Advanced
1. Experiment with channel combinations
2. Try rows with different characteristics (edges, uniform regions)
3. Design filters to enhance specific frequencies
4. Analyze the relationship between pole positions and filtering effects

## Quick Experiments

### Experiment 1: Channel Comparison
1. Select the same row
2. Switch between R, G, B, and Luminance channels
3. Notice how different channels have different frequency content

### Experiment 2: Edge Detection
1. Select a row that spans from bright to dark area
2. Move pole selection to high frequencies
3. Generate FIR and observe edge enhancement

### Experiment 3: Smoothing
1. Select a noisy-looking row
2. Move pole selection to low frequencies  
3. Generate FIR and observe smoothing effect

### Experiment 4: Band-Pass Filtering
1. Create two separate pole selections
2. Generate FIR and see band-pass effect
3. Observe what signals pass through vs. get blocked

## Display Options

Toggle these checkboxes to customize your view:
- **Show Grid**: Adds grid lines to all signal plots
- **Show Poles/Zeros**: Shows/hides the selection circle in Z-plane
- **Show Magnitude**: Displays the magnitude spectrum

## Tips & Tricks

1. **Better Image**: Click URL input and paste any image URL (must support CORS)
2. **Fine Tuning**: Use sliders for precise pole/zero positioning
3. **Reset**: Simply select a new row to start fresh
4. **Observation**: Compare the input signal with the filtered output
5. **Real-time**: All changes update instantly - experiment freely!

## Common Issues

**Issue**: Image won't load  
**Solution**: Make sure URL is valid and publicly accessible

**Issue**: Flickering canvases  
**Solution**: This is normal - the tool updates in real-time

**Issue**: Very noisy frequency response  
**Solution**: Select a longer row by choosing a row near the middle of tall images

**Issue**: Filter doesn't seem to do anything  
**Solution**: Make sure you've clicked "Generate FIR Coefficients" button

## Keyboard Shortcuts

Currently the tool uses mouse/touch interactions. Consider trying:
- Different rows (hold click and drag to test)
- All four channel options
- Extreme slider values to see effects

## Next Steps

Once comfortable with the basics:
1. Read the full README.md for technical details
2. Experiment with different image sources
3. Try to predict filter effects before generating them
4. Explore how signal characteristics relate to frequency content

## Signal Processing Concepts Demonstrated

- **DTFT**: Frequency analysis of your signal
- **Z-Plane**: Graphical filter design method
- **FIR Filters**: Time-domain filter coefficients
- **Convolution**: Applying filter to signal
- **Windowing**: Smooth frequency transitions

---

**Happy Learning!** 🎓📊

For deeper understanding, refer to Digital Signal Processing textbooks or online courses about:
- Frequency Analysis
- Filter Design
- Z-Transform
- Fourier Analysis
