// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    ColorSpace,
} = require('./enum');

const MAX_BYTE = 0xFF;
/** Red pixel luminosity. */
const LUM_R = 0.2126;
/** Green pixel luminosity. */
const LUM_G = 0.7152;
/** Blue pixel luminosity. */
const LUM_B = 0.0722;


/** Return this unsigned byte as an integer. */
function uByteInt(b) {
    return b & MAX_BYTE;
}
/** Measure the luminosity at the specified index. */
function rgbLuminosityAt(array, index) {
    return LUM_R * uByteInt(array[index]) +
            LUM_G * uByteInt(array[index + 1]) +
            LUM_B * uByteInt(array[index + 2]);
}
/**
 * Find the correct point between this intensity value (0x00-0xFF) and white based on alpha level (0x00-0xFF)
 * where alpha 0x00 is white and alpha 0xFF is the original intensity.
 */
function applyAlpha(intensity, alpha) {
    return Math.round(intensity * alpha / MAX_BYTE - alpha + MAX_BYTE);
}



/** Identifies a color space which describes how each pixel of image data is encoded. */
class PDLColorSpace {
    /** Four bytes per pixel: Red, Green, Blue, Alpha. */
    static Rgba = 4;

    /** Three bytes per pixel: Red, Green, Blue. */
    static Rgb = 3;

    /** One byte per pixel, between 0x00=Black and 0xFF=White. */
    static Grayscale = 1;

    /** Return a converter lambda that will copy bytes from this color space to another. */
    static converter(inputColor, outputColor) {
        switch (inputColor) {
            case PDLColorSpace.Grayscale:
                return PDLColorSpace.grayscaleConverter(outputColor);
            case PDLColorSpace.Rgb:
                return PDLColorSpace.rgbConverter(outputColor);
            case PDLColorSpace.Rgba:
                return PDLColorSpace.rgbaConverter(outputColor);
            default:
                throw new Error("Unexpected value: " + inputColor);
        }
    }

    /** Return a function that converts a Grayscale input array to an outputColor output stream. */
    static grayscaleConverter(outputColor) {
        switch (outputColor) {
            case PDLColorSpace.Grayscale:
                return PDLColorSpace.passThrough(PDLColorSpace.Grayscale);
            case PDLColorSpace.Rgb:
                return (input, inputOffset, output) => {
                    let byteValue = uByteInt(input[inputOffset]);
                    output.write(byteValue);
                    output.write(byteValue);
                    output.write(byteValue);
                };
            case PDLColorSpace.Rgba:
                return (input, inputOffset, output) => {
                    let byteValue = uByteInt(input[inputOffset]);
                    output.write(byteValue);
                    output.write(byteValue);
                    output.write(byteValue);
                    output.write(MAX_BYTE);
                };
            default:
                throw new Error("Unexpected value: " + outputColor);
        }
    }

    /** Return a function that converts an Rgb input array to an outputColor output stream. */
    static rgbConverter(outputColor) {
        switch (outputColor) {
            case PDLColorSpace.Grayscale:
                return (input, inputOffset, output) => {
                    output.write(Math.round(rgbLuminosityAt(input, inputOffset)));
                };
            case PDLColorSpace.Rgb:
                return PDLColorSpace.passThrough(PDLColorSpace.Rgb);
            case PDLColorSpace.Rgba:
                return (input, inputOffset, output) => {
                    output.write(uByteInt(input[inputOffset]));
                    output.write(uByteInt(input[inputOffset + 1]));
                    output.write(uByteInt(input[inputOffset + 2]));
                    output.write(MAX_BYTE);
                };
            default:
                throw new Error("Unexpected value: " + outputColor);
        }
    }

    /** Return a function that converts an Rgba input array to an outputColor output stream. */
    static rgbaConverter(outputColor) {
        switch (outputColor) {
            case PDLColorSpace.Grayscale:
                return (input, inputOffset, output) => {
                    output.write(
                        applyAlpha(
                            rgbLuminosityAt(input, inputOffset),
                            uByteInt(input[inputOffset + 3])
                        )
                    );
                };
            case PDLColorSpace.Rgb:
                return (input, inputOffset, output) => {
                    let alpha = uByteInt(input[inputOffset + 3]);
                    if (alpha == 0x00) {
                        output.write(MAX_BYTE);
                        output.write(MAX_BYTE);
                        output.write(MAX_BYTE);
                    } else if (alpha == 0xFF) {
                        output.write(input, inputOffset, 3);
                    } else {
                        output.write(applyAlpha(uByteInt(input[inputOffset]), alpha));
                        output.write(applyAlpha(uByteInt(input[inputOffset + 1]), alpha));
                        output.write(applyAlpha(uByteInt(input[inputOffset + 2]), alpha));
                    }
                };
            case PDLColorSpace.Rgba:
                return PDLColorSpace.passThrough(PDLColorSpace.Rgba);
            default:
                throw new Error("Unexpected value: " + outputColor);
        }
    }

    /** A converter function that passes data through unmodified. */
    static passThrough(inputColor) {
        return (input, inputOffset, output) => {
            output.write(input, inputOffset, inputColor);
        };
    }

    /** Write input pixels encoded in this ColorSpace to output in outputColor. */
    static convert(input, output, inputColor, outputColor) {
        let inputPixel = Buffer.alloc(inputColor);
        const converter = converter(inputColor, outputColor);
        while (input.read(inputPixel) != -1) {
            converter.convert(inputPixel, 0, output);
        }
    }

    static fromPwgColorSpace(color) {
        if (color === ColorSpace.Rgb) {
            return PDLColorSpace.Rgb;
        } else if (color === ColorSpace.Srgb) {
            return PDLColorSpace.Rgb;
        } else if (color == ColorSpace.Sgray) {
            return PDLColorSpace.Grayscale;
        }
        throw Error(`No conversion available from pwgcolorspace: ${color}`);
    }

    static toPwgColorSpace(color) {
        if (color === PDLColorSpace.Rgb) {
            return ColorSpace.Srgb;
        } else if (color === PDLColorSpace.Grayscale) {
            return ColorSpace.Sgray;
        }
        throw Error(`No conversion available from pdlcolorspace: ${color}`);
    }
}

module.exports = {
    PDLColorSpace,
};
