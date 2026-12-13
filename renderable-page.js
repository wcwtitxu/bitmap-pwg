// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    PDLColorSpace
} = require('./pdl-colorspace');


const WHITE_BYTE = 0xFF;

/** Swap two chunks in a byte array based on their absolute locations. */
function swap(buf, pos1, pos2, size) {
    if (size === 1) {
        const t = buf[pos1];
        buf[pos1] = buf[pos2];
        buf[pos2] = t;
        return;
    }
    const tmp = Buffer.allocUnsafe(size);
    buf.copy(tmp, 0, pos1, pos1 + size);
    buf.copy(buf, pos1, pos2, pos2 + size);
    tmp.copy(buf, pos2, 0, size);
}



function getHeight(buf, width, bytesPerPixel) {
    const total = buf.byteLength;
    const rowBytes = width * bytesPerPixel;
    if (total % rowBytes !== 0) {
        throw new Error('buffer length not aligned: cannot split into full rows');
    }
    return total / rowBytes;
}

/** Rotate the pixels in this byte array 180 degrees. */
function rotate180(buf, width, bytesPerPixel) {
  // 第一步：上下翻转（flipY）
  flipY(buf, width, bytesPerPixel);
  // 第二步：每行左右翻转（flipX）
  flipX(buf, width, bytesPerPixel);
}


/** Rotate the pixels in this even-height byte array 180 degrees. */
function flipX(buf, width, bytesPerPixel) {
    const height = getHeight(buf, width, bytesPerPixel);
    const rowBytes = width * bytesPerPixel;
    const halfX = Math.floor(width / 2);

    for (let y = 0; y < height; y++) {
        const rowStart = y * rowBytes;
        for (let x = 0; x < halfX; x++) {
            const left = rowStart + x * bytesPerPixel;
            const right = rowStart + (width - 1 - x) * bytesPerPixel;
            swap(buf, left, right, bytesPerPixel);
        }
    }
}

/** Rotate the pixels in this even-height byte array 180 degrees. */
function flipY(buf, width, bytesPerPixel) {
    const height = getHeight(buf, width, bytesPerPixel);
    const rowBytes = width * bytesPerPixel;
    const half = Math.floor(height / 2);

    for (let y = 0; y < half; y++) {
        const otherY = height - 1 - y;
        swap(
            buf,
            y * rowBytes,
            otherY * rowBytes,
            rowBytes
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
        const widthPixels = this.widthPixels;
        const heightPixels = this.heightPixels;
        const newPage = new RenderablePage(widthPixels, heightPixels);
        newPage.render = function (yOffset, swathHeight, colorSpace, byteArray) {
            self.render(heightPixels - yOffset - swathHeight, swathHeight, colorSpace, byteArray);
            rotate180(byteArray, widthPixels, colorSpace);
        };
        return newPage;
    }

    /** Return a version of this page, but flipped top-to-bottom. */
    flipY() {
        const self = this;
        const widthPixels = this.widthPixels;
        const heightPixels = this.heightPixels;
        const newPage = new RenderablePage(widthPixels, heightPixels);
        newPage.render = function (yOffset, swathHeight, colorSpace, byteArray) {
            self.render(heightPixels - yOffset - swathHeight, swathHeight, colorSpace, byteArray);
            flipY(byteArray, widthPixels, colorSpace);
        };
        return newPage;
    }

    /** Return a version of this page, but flipped left-to-right. */
    flipX() {
        const self = this;
        const widthPixels = this.widthPixels;
        const heightPixels = this.heightPixels;
        const newPage = new RenderablePage(widthPixels, heightPixels);
        newPage.render = function (yOffset, swathHeight, colorSpace, byteArray) {
            self.render(yOffset, swathHeight, colorSpace, byteArray);
            flipX(byteArray, widthPixels, colorSpace);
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
