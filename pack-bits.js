
const { BytesOutputStream } = require('./bytes-stream');

/**
 * Encoder/Decoder for the PackBits algorithm described in the Wi-Fi Peer-to-Peer Services Print Technical
 * Specification v1.1
 */

 const MAX_GROUP = 128;
 const MAX_LINE_REPEAT = 256;
 const NON_REPEAT_SUBTRACT_FROM = 257;
 const BITS_PER_BYTE = 8;

/** Compare a section of this ByteArray with a section of the same length in another byte array */
function arrayEquals(array, offset, length, other, otherOffset) {
    for (let index = 0; index < length; index++) {
        if (array[offset + index] !== other[otherOffset + index]) return false;
    }
    return true;
}
function contentEquals(array1, array2) {
    if (array1.length != array2.length) return false;
    for (let i = 0; i < array1.length; i++) {
        if (array1[i] != array2[i]) return false;
    }
    return true;
}

/** Manage the mutable context during encoding */
class EncodeContext {
    pixelsIn;
    bytesOut;
    bytesPerPixel;
    bytesPerLine;
    lineArrayValid = false;
    lineArray;
    nextLineArrayValid = false;
    nextLineArray;
    lineRepeatCount = 0;
    bytePos = 0;
    pixelCount = 0;
    
    constructor(
        pixelsIn,
        bytesOut,
        bytesPerPixel,
        pixelsPerLine
    ) {
        this.pixelsIn = pixelsIn;
        this.bytesOut = bytesOut;
        this.bytesPerPixel = bytesPerPixel;
        this.bytesPerLine = bytesPerPixel * pixelsPerLine;
        this.lineArray = Buffer.alloc(this.bytesPerLine);
        this.nextLineArray = Buffer.alloc(this.bytesPerLine);
    }
    
    /** Consume the next event from the current encoding context */
    encode() {
        while (this.readNextLine()) {
            this.bytesOut.write(this.lineRepeatCount - 1);
            this.encodePixelGroups();
        }
    }
    
    encodePixelGroups() {
        this.bytePos = 0;
        while (this.bytePos < this.lineArray.length) {
            if (this.bytePos + this.bytesPerPixel == this.lineArray.length) {
                // Exactly one pixel left so encode it as repeating of 1
                this.pixelCount = 1;
                this.encodeRepeatingPixelGroup();
            } else if (arrayEquals(this.lineArray, this.bytePos, this.bytesPerPixel, this.lineArray, this.bytePos + this.bytesPerPixel)) {
                this.pixelCount = 2;
                this.seekNonMatchingPixel();
                this.encodeRepeatingPixelGroup();
            } else {
                // Non-repeating pixels, seek the first two matching pixels at end
                this.pixelCount = 2;
                this.seekMatchingPixels();
                if (this.pixelCount == 1) {
                    this.encodeRepeatingPixelGroup();
                } else {
                    this.encodeNonRepeatingPixelGroup();
                }
            }
        }
    }
    
    seekNonMatchingPixel() {
        // Multiple repeating pixels, seek EOL or non-matching pixel
        let nextPixelIndex = this.bytePos + this.pixelCount * this.bytesPerPixel;
        while (this.pixelCount < MAX_GROUP &&
                nextPixelIndex < this.lineArray.length &&
                arrayEquals(this.lineArray, this.bytePos, this.bytesPerPixel, this.lineArray, nextPixelIndex)) {
            this.pixelCount++;
            nextPixelIndex += this.bytesPerPixel;
        }
    }
    
    seekMatchingPixels() {
        let nextPixelIndex = this.bytePos + this.pixelCount * this.bytesPerPixel;
        while (nextPixelIndex < this.lineArray.length && this.pixelCount < MAX_GROUP) {
            if (arrayEquals(
                    this.lineArray, nextPixelIndex - this.bytesPerPixel, this.bytesPerPixel,
                    this.lineArray, nextPixelIndex)) {
                // We found two matching pixels so back up
                this.pixelCount--;
                break;
            } else {
                this.pixelCount++;
                nextPixelIndex += this.bytesPerPixel;
            }
        }
    }
    
    encodeRepeatingPixelGroup() {
        this.bytesOut.write(this.pixelCount - 1);
        this.bytesOut.write(this.lineArray, this.bytePos, this.bytesPerPixel);
        this.bytePos += this.pixelCount * this.bytesPerPixel;
    }
    
    encodeNonRepeatingPixelGroup() {
        this.bytesOut.write(NON_REPEAT_SUBTRACT_FROM - this.pixelCount);
        this.bytesOut.write(this.lineArray, this.bytePos, this.bytesPerPixel * this.pixelCount);
        this.bytePos += this.pixelCount * this.bytesPerPixel;
    }
    
    readNextLine() {
        this.lineArrayValid = false;
        
        // Take the next line if we can
        if (this.nextLineArrayValid) {
            let swap = this.lineArray;
            this.lineArray = this.nextLineArray;
            this.nextLineArray = swap;
            this.nextLineArrayValid = false;
            this.lineArrayValid = true;
        }
        
        // Read a new line if we need it
        if (!this.lineArrayValid) {
            if (!this.readLine(this.lineArray)) return false;
        }
        
        // Now read additional lines beyond lineIn to see if there are repeats
        this.lineRepeatCount = 1;
        while (this.lineRepeatCount <= MAX_LINE_REPEAT) {
            if (this.readLine(this.nextLineArray)) {
                if (contentEquals(this.lineArray, this.nextLineArray)) {
                    this.lineRepeatCount++;
                } else {
                    // We found a different line so hold for later
                    this.nextLineArrayValid = true;
                    break;
                }
            } else {
                // No more lines to read
                this.nextLineArrayValid = false;
                break;
            }
        }
        return true;
    }
    
    readLine(into) {
        let bytesRead = this.pixelsIn.read(into);
        if (bytesRead == -1) {
            return false;
        } else if (bytesRead == into.length) {
            return true;
        } else {
            throw new Error("Could not read whole line (" + bytesRead + " bytes instead of " + this.lineArray.length);
        }
    }
}

class PackBits {
    /** Number of bits per pixel (1 for bi-level, 8 for grayscale, 24 for RGB) */
    bitsPerPixel;
    /** Total number of pixels on each horizontal line */
    pixelsPerLine;
    
    constructor(bitsPerPixel, pixelsPerLine) {
        this.bitsPerPixel = bitsPerPixel;
        this.pixelsPerLine = pixelsPerLine;
    }
    
    /** Reads [inputPixels] until there are no more, writing encoded bytes to [outputBytes] */
    encode(inputPixels, outputBytes) {
        let context = new EncodeContext(
            inputPixels,
            outputBytes,
            Math.ceil(this.bitsPerPixel / BITS_PER_BYTE),
            this.pixelsPerLine
        );
        context.encode();
    }
    
    
    /**
     * Read PackBits-encoded [inputBytes] into pixels in the OutputStream until [lines] have been reached.
     */
    decode(inputBytes, outputPixels, lines) {
        let linesWritten = 0;
        while (linesWritten < lines) {
            let lineRepeat = inputBytes.read();
            if (lineRepeat == -1) throw new Error("Too few lines (read " + linesWritten + ", expected " + lines + ")");
            let line = this.decodeLine(inputBytes, this.pixelsPerLine);
            for (let i = 0; i < (lineRepeat + 1); i++) {
                linesWritten++;
                outputPixels.write(line);
            }
        }
        if (linesWritten > lines) throw new Error("Too many lines (read " + linesWritten + ", expected " + lines + ")");
    }
    
    decodeLine(bytes, pixelsPerLine) {
        let pixels = new BytesOutputStream();
        const pixelSize = Math.ceil(this.bitsPerPixel / BITS_PER_BYTE);
        let pixel = Buffer.alloc(pixelSize);
        while (pixels.size() < pixelsPerLine * pixelSize) {
            let control = bytes.read();
            if (control === -1) throw new Error("EOF before EOL");
            if (control < MAX_GROUP) {
                bytes.read(pixel);
                for (let i = 0; i < control + 1; i++) {
                    pixels.write(pixel);
                }
            } else {
                // 257 - control = count
                for (let i = 0; i < (NON_REPEAT_SUBTRACT_FROM - control); i++) {
                    bytes.read(pixel);
                    pixels.write(pixel);
                }
            }
        }
        if (pixels.size() > pixelsPerLine * pixelSize) {
            throw new Error(
                "Line too long; " + pixels.size() + " with max" + " " + (pixelsPerLine / this.bitsPerPixel * BITS_PER_BYTE)
            );
        }
        return pixels.toBytes();
    }
}

module.exports = {
    PackBits,
    BITS_PER_BYTE,
};

