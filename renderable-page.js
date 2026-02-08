// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    PDLColorSpace
} = require('./pdl-colorspace');


const WHITE_BYTE = 0xFF;

/** Swap two chunks in a byte array based on their absolute locations. */
function swap(buf, pos1, pos2, size) {
    if (size == 1) {
        let swapped = buf[pos1];
        buf[pos1] = buf[pos2];
        buf[pos2] = swapped;
    } else {
        const array = buf.slice(pos1, pos1 + size);
        buf.copy(buf, pos1, pos2, pos2 + size)
        array.copy(buf, pos2, 0, size);
    }
}

/** Rotate the pixels in this byte array 180 degrees. */
function rotate180(buf, width, bytesPerPixel) {
    let height = size / (width * bytesPerPixel);
    for (let y = 0; y < (height / 2); y++) {
        for (let x = 0;  x < width; x++) {
            swap(
                buf,
                (y * width + x) * bytesPerPixel,
                (((height - y) * width) - x - 1) * bytesPerPixel,
                bytesPerPixel
            );
        }
    }
    // If height is odd then we have to also flip the middle line end-to-end
    let middle = height / 2
    if (middle % 2 != 0) {
        for (let x = 0; x < width / 2; x ++) {
            swap(
                buf,
                (middle * width + x) * bytesPerPixel,
                ((middle * width + width - x - 1) * bytesPerPixel),
                bytesPerPixel
            );
        }
    }
}

/** Rotate the pixels in this even-height byte array 180 degrees. */
function flipX(buf, width, bytesPerPixel) {
    let height = size / (width * bytesPerPixel);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width / 2; x ++) {
            swap(
                buf,
                (y * width + x) * bytesPerPixel,
                ((y * width + width - x - 1) * bytesPerPixel),
                bytesPerPixel
            );
        }
    }
}

/** Rotate the pixels in this even-height byte array 180 degrees. */
function flipY(buf, width, bytesPerPixel) {
    let height = size / (width * bytesPerPixel);
    for (let y = 0; y < (height / 2); y++) {
        swap(
            buf,
            y * width * bytesPerPixel,
            (height - y - 1) * width * bytesPerPixel,
            width * bytesPerPixel
        );
    }
}


/** A page whose contents can be rendered to an [IntArray] of pixels. */
class RenderablePage {
    /** Width of the entire page, in pixels. */
    widthPixels;
    /** Height of the entire page, in pixels. */
    heightPixels;

    constructor(width, height) {
        this.widthPixels = width;
        this.heightPixels = height;
    }

    /**
     * Render a full-width swath of the page into an array of bytes at the given DPI.
     */
    render(
        /** yOffset from top of page, in pixels. */
        yOffset,
        /** height of swath to be rendered, in pixels. */
        swathHeight,
        /** Color Space defining how each pixel is to be encoded. */
        colorSpace,
        /** A [ByteArray] having the correct size available for this swath (see [renderSize]). */
        byteArray
    ) {

    }

    /**
     * Return the number of bytes which must be present in the byteArray supplied to [render]. The value
     * is calculated according to the following formula:
     *
     * [widthPixels] * [colorSpace] . [ColorSpace.bytesPerPixel] * [swathHeight]
     */
    renderSize(swathHeight, colorSpace) {
        return this.widthPixels * colorSpace * swathHeight;
    }

    /** Return a version of this page, but rotated 180 degrees. */
    rotated() {
        const self = this;
        const newPage = new RenderablePage(this.widthPixels, this.heightPixels);
        newPage.render = function(yOffset, swathHeight, colorSpace, byteArray) {
            self.render(yOffset, swathHeight, colorSpace, byteArray);
            rotate180(byteArray, widthPixels, colorSpace.bytesPerPixel);
        };
        return newPage;
    }

    /** Return a version of this page, but flipped top-to-bottom. */
    flipY() {
        const self = this;
        const newPage = new RenderablePage(this.widthPixels, this.heightPixels);
        newPage.render = function(yOffset, swathHeight, colorSpace, byteArray) {
            self.render(heightPixels - yOffset - swathHeight, swathHeight, colorSpace, byteArray);
            flipY(byteArray, widthPixels, colorSpace.bytesPerPixel);
        };
        return newPage;
    }

    /** Return a version of this page, but flipped left-to-right. */
    flipX() {
        const self = this;
        const newPage = new RenderablePage(this.widthPixels, this.heightPixels);
        newPage.render = function(yOffset, swathHeight, colorSpace, byteArray) {
            self.render(yOffset, swathHeight, colorSpace, byteArray);
            flipX(byteArray, widthPixels, colorSpace.bytesPerPixel);
        };
        return newPage;
    }

    /** Return a blank version of this page (same width/height but all pixels white). */
    blank() {
        const newPage = new RenderablePage(this.widthPixels, this.heightPixels);
        newPage.render = function(yOffset, swathHeight, colorSpace, byteArray) {
            byteArray.fill(WHITE_BYTE);
        };
        return newPage;
    }
}

module.exports = {
    RenderablePage,
};
