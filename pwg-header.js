// © Copyright 2018 - 2024 HP Development Company, L.P.
// SPDX-License-Identifier: MIT
const {
	When,
	Edge,
	ColorOrder,
	Orientation,
	ColorSpace,
	MediaPosition,
    PrintQuality,
} = require('./enum');

const {
    PackBits
} = require('./pack-bits');

const PWG_RASTER_NAME = "PwgRaster";
const MAX_VENDOR_DATA_SIZE = 1088;
const HEADER_SIZE = 1796;
const WHITE = 0xFFFFFF;
const CSTRING_LENGTH = 64;



function toBoolean(value) {
    return value != 0;
}

/**
 * Read a zero-padded fixed-width string
 */
function readCString(dis) {
    let bytes = Buffer.alloc(CSTRING_LENGTH);
    dis.read(bytes);
    let str = bytes.toString('utf-8');
    let nullIndex = str.indexOf('\u0000');
    if (nullIndex >= 0) {
        return str.substring(0, nullIndex);
    }
    return str;
}

function readInt(dis) {
    const a = dis.read();
    const b = dis.read();
    const c = dis.read();
    const d = dis.read();
    return (a << 24) | (b << 16) | (c << 8) | d;
}

/**
 * Write 0-bytes into the output stream, bytes long.
 */
function writeReserved(dos, bytes) {
    dos.write(Buffer.alloc(bytes));
}

/**
 * Write the specified string, up to width bytes, zero-padded to exactly width.
 */
function writeCString(dos, string) {
    let bytes = Buffer.from(string, 'utf-8');
    dos.write(bytes, 0, Math.min(CSTRING_LENGTH, bytes.length));
    writeReserved(dos, CSTRING_LENGTH - bytes.length);
}

/**
 * Write an enum value object.
 */
function writeInt(dos, intValue) {
    if (intValue === true) {
        intValue = 1;
    } else if (intValue === false) {
        intValue = 0;
    }
    dos.write((intValue >>> 24) & 0xFF);
    dos.write((intValue >>> 16) & 0xFF);
    dos.write((intValue >>>  8) & 0xFF);
    dos.write((intValue >>>  0) & 0xFF);
}

// Builder to handle default parameters
class Builder {
    mediaColor = "";
    mediaType = "";
    printContentOptimize = "";
    cutMedia = When.Never;
    duplex = false;
    hwResolutionX;
    hwResolutionY;
    insertSheet = false;
    jog = When.Never;
    leadingEdge = Edge.ShortEdgeFirst;
    mediaPosition = MediaPosition.Auto;
    mediaWeightMetric = 0;
    numCopies = 1;
    orientation = Orientation.Portrait;
    pageSizeX = 0;
    pageSizeY = 0;
    tumble = false;
    width;
    height;
    bitsPerColor;
    bitsPerPixel;
    colorOrder = ColorOrder.Chunky;
    colorSpace;
    totalPageCount = 0;
    crossFeedTransform = 1;
    feedTransform = 1;
    imageBoxLeft = 0;
    imageBoxTop = 0;
    imageBoxRight = 0;
    imageBoxBottom = 0;
    alternatePrimary = WHITE;
    printQuality = PrintQuality.Default;
    vendorIdentifier = 0;
    vendorData = Buffer.from('');
    renderingIntent = "";
    pageSizeName = "";

    setMediaColor(mediaColor) {
        this.mediaColor = mediaColor;
        return this;
    }

    setMediaType(mediaType) {
        this.mediaType = mediaType;
        return this;
    }

    setPrintContentOptimize(printContentOptimize) {
        this.printContentOptimize = printContentOptimize;
        return this;
    }

    setCutMedia(cutMedia) {
        this.cutMedia = cutMedia;
        return this;
    }

    setDuplex(duplex) {
        this.duplex = duplex;
        return this;
    }

    setHwResolutionX(hwResolutionX) {
        this.hwResolutionX = hwResolutionX;
        return this;
    }

    setHwResolutionY(hwResolutionY) {
        this.hwResolutionY = hwResolutionY;
        return this;
    }

    setInsertSheet(insertSheet) {
        this.insertSheet = insertSheet;
        return this;
    }

    setJog(jog) {
        this.jog = jog;
        return this;
    }

    setLeadingEdge(leadingEdge) {
        this.leadingEdge = leadingEdge;
        return this;
    }

    setMediaPosition(mediaPosition) {
        this.mediaPosition = mediaPosition;
        return this;
    }

    setMediaWeightMetric(mediaWeightMetric) {
        this.mediaWeightMetric = mediaWeightMetric;
        return this;
    }

    setNumCopies(numCopies) {
        this.numCopies = numCopies;
        return this;
    }

    setOrientation(orientation) {
        this.orientation = orientation;
        return this;
    }

    setPageSizeX(pageSizeX) {
        this.pageSizeX = pageSizeX;
        return this;
    }

    setPageSizeY(pageSizeY) {
        this.pageSizeY = pageSizeY;
        return this;
    }

    setTumble(tumble) {
        this.tumble = tumble;
        return this;
    }

    setWidth(width) {
        this.width = width;
        return this;
    }

    setHeight(height) {
        this.height = height;
        return this;
    }

    setBitsPerColor(bitsPerColor) {
        this.bitsPerColor = bitsPerColor;
        return this;
    }

    setBitsPerPixel(bitsPerPixel) {
        this.bitsPerPixel = bitsPerPixel;
        return this;
    }

    setColorOrder(colorOrder) {
        this.colorOrder = colorOrder;
        return this;
    }

    setColorSpace(colorSpace) {
        this.colorSpace = colorSpace;
        return this;
    }

    setTotalPageCount(totalPageCount) {
        this.totalPageCount = totalPageCount;
        return this;
    }

    setCrossFeedTransform(crossFeedTransform) {
        this.crossFeedTransform = crossFeedTransform;
        return this;
    }

    setFeedTransform(feedTransform) {
        this.feedTransform = feedTransform;
        return this;
    }

    setImageBoxLeft(imageBoxLeft) {
        this.imageBoxLeft = imageBoxLeft;
        return this;
    }

    setImageBoxTop(imageBoxTop) {
        this.imageBoxTop = imageBoxTop;
        return this;
    }

    setImageBoxRight(imageBoxRight) {
        this.imageBoxRight = imageBoxRight;
        return this;
    }

    setImageBoxBottom(imageBoxBottom) {
        this.imageBoxBottom = imageBoxBottom;
        return this;
    }

    setAlternatePrimary(alternatePrimary) {
        this.alternatePrimary = alternatePrimary;
        return this;
    }

    setPrintQuality(printQuality) {
        this.printQuality = printQuality;
        return this;
    }

    setVendorIdentifier(vendorIdentifier) {
        this.vendorIdentifier = vendorIdentifier;
        return this;
    }

    setVendorData(vendorData) {
        this.vendorData = vendorData;
        return this;
    }

    setRenderingIntent(renderingIntent) {
        this.renderingIntent = renderingIntent;
        return this;
    }

    setPageSizeName(pageSizeName) {
        this.pageSizeName = pageSizeName;
        return this;
    }

    build() {
        return new PwgHeader(
                this.mediaColor,
                this.mediaType,
                this.printContentOptimize,
                this.cutMedia,
                this.duplex,
                this.hwResolutionX,
                this.hwResolutionY,
                this.insertSheet,
                this.jog,
                this.leadingEdge,
                this.mediaPosition,
                this.mediaWeightMetric,
                this.numCopies,
                this.orientation,
                this.pageSizeX,
                this.pageSizeY,
                this.tumble,
                this.width,
                this.height,
                this.bitsPerColor,
                this.bitsPerPixel,
                this.colorOrder,
                this.colorSpace,
                this.totalPageCount,
                this.crossFeedTransform,
                this.feedTransform,
                this.imageBoxLeft,
                this.imageBoxTop,
                this.imageBoxRight,
                this.imageBoxBottom,
                this.alternatePrimary,
                this.printQuality,
                this.vendorIdentifier,
                this.vendorData,
                this.renderingIntent,
                this.pageSizeName
        );
    }
}


/**
 * All elements of a PWG Raster header as described in section 4.3 of
 * <a href="https://ftp.pwg.org/pub/pwg/candidates/cs-ippraster10-20120420-5102.4.pdf">PWG-5102.4</a>.
 */
class PwgHeader {
    static HEADER_SIZE = HEADER_SIZE;
    mediaColor = '';
    mediaType = '';
    printContentOptimize = '';
    cutMedia = When.Never;
    /** True if printing two-sided. */
    duplex = false;
    
    hwResolutionX;
    hwResolutionY;
    insertSheet = false;
    jog = When.Never;
    leadingEdge = Edge.ShortEdgeFirst;
    mediaPosition = MediaPosition.Auto;
    mediaWeightMetric = 0;
    numCopies = 0;
    orientation = Orientation.Portrait;
    /** Media width in points. */
    pageSizeX = 0;
    /** Media height in points. */
    pageSizeY = 0;
    /** True if two-sided printing should be flipped along the short-edge. */
    tumble = false;
    /** Full-bleed page width in pixels. */
    width;
    /** Full-bleed page height in pixels. */
    height;
    bitsPerColor;
    bitsPerPixel;
    colorOrder = ColorOrder.Chunky;
    colorSpace;
    totalPageCount = 0;
    crossFeedTransform = 1;
    feedTransform = 1;
    /** Left position of non-blank area in pixels, if image box is known. */
    imageBoxLeft = 0;
    /** Top position of non-blank area in pixels, if image box is known. */
    imageBoxTop = 0;
    /** Right position of non-blank area in pixels, if image box is known. */
    imageBoxRight = 0;
    /** Bottom position of non-blank area in pixels, if image box is known. */
    imageBoxRight = 0;
    /** An sRGB color field containing 24 bits of color data. Default: WHITE */
    alternatePrimary = WHITE;
    printQuality = PrintQuality.Default;
    /** USB vendor identification number or 0. */
    vendorIdentifier = 0;
    /** Octets containing 0-1088 bytes of vendor-specific data. */
    vendorData = Buffer.from('');
    renderingIntent = "";
    pageSizeName = "";

    constructor(
        mediaColor,
        mediaType,
        printContentOptimize,
        cutMedia,
        duplex,
        hwResolutionX,
        hwResolutionY,
        insertSheet,
        jog,
        leadingEdge,
        mediaPosition,
        mediaWeightMetric,
        numCopies,
        orientation,
        pageSizeX,
        pageSizeY,
        tumble,
        width,
        height,
        bitsPerColor,
        bitsPerPixel,
        colorOrder,
        colorSpace,
        totalPageCount,
        crossFeedTransform,
        feedTransform,
        imageBoxLeft,
        imageBoxTop,
        imageBoxRight,
        imageBoxBottom,
        alternatePrimary,
        printQuality,
        vendorIdentifier,
        vendorData,
        renderingIntent,
        pageSizeName
    ) {
        this.mediaColor = mediaColor;
        this.mediaType = mediaType;
        this.printContentOptimize = printContentOptimize;
        this.cutMedia = cutMedia;
        this.duplex = duplex;
        this.hwResolutionX = hwResolutionX;
        this.hwResolutionY = hwResolutionY;
        this.insertSheet = insertSheet;
        this.jog = jog;
        this.leadingEdge = leadingEdge;
        this.mediaPosition = mediaPosition;
        this.mediaWeightMetric = mediaWeightMetric;
        this.numCopies = numCopies;
        this.orientation = orientation;
        this.pageSizeX = pageSizeX;
        this.pageSizeY = pageSizeY;
        this.tumble = tumble;
        this.width = width;
        this.height = height;
        this.bitsPerColor = bitsPerColor;
        this.bitsPerPixel = bitsPerPixel;
        this.colorOrder = colorOrder;
        this.colorSpace = colorSpace;
        this.totalPageCount = totalPageCount;
        this.crossFeedTransform = crossFeedTransform;
        this.feedTransform = feedTransform;
        this.imageBoxLeft = imageBoxLeft;
        this.imageBoxTop = imageBoxTop;
        this.imageBoxRight = imageBoxRight;
        this.imageBoxBottom = imageBoxBottom;
        this.alternatePrimary = alternatePrimary;
        this.printQuality = printQuality;
        this.vendorIdentifier = vendorIdentifier;
        this.vendorData = vendorData;
        this.renderingIntent = renderingIntent;
        this.pageSizeName = pageSizeName;

        // Initialize computed properties
        this.bytesPerLine = ((this.bitsPerPixel * this.width + 7) / 8);
        this.numColors = this.bitsPerPixel / this.bitsPerColor;
        this.packBits = new PackBits(this.bitsPerPixel, this.width);

        // Validation from init block
        if (vendorData.length > MAX_VENDOR_DATA_SIZE) {
            throw new Error("vendorData.size of " + vendorData.length + 
                    " must not be > " + MAX_VENDOR_DATA_SIZE);
        }
    }

    // Getters
    getMediaColor() {
        return this.mediaColor;
    }

    getMediaType() {
        return this.mediaType;
    }

    getPrintContentOptimize() {
        return this.printContentOptimize;
    }

    getCutMedia() {
        return this.cutMedia;
    }

    isDuplex() {
        return this.duplex;
    }

    getHwResolutionX() {
        return this.hwResolutionX;
    }

    getHwResolutionY() {
        return this.hwResolutionY;
    }

    isInsertSheet() {
        return this.insertSheet;
    }

    getJog() {
        return this.jog;
    }

    getLeadingEdge() {
        return this.leadingEdge;
    }

    getMediaPosition() {
        return this.mediaPosition;
    }

    getMediaWeightMetric() {
        return this.mediaWeightMetric;
    }

    getNumCopies() {
        return this.numCopies;
    }

    getOrientation() {
        return this.orientation;
    }

    getPageSizeX() {
        return this.pageSizeX;
    }

    getPageSizeY() {
        return this.pageSizeY;
    }

    isTumble() {
        return this.tumble;
    }

    getWidth() {
        return this.width;
    }

    getHeight() {
        return this.height;
    }

    getBitsPerColor() {
        return this.bitsPerColor;
    }

    getBitsPerPixel() {
        return this.bitsPerPixel;
    }

    getColorOrder() {
        return this.colorOrder;
    }

    getColorSpace() {
        return this.colorSpace;
    }

    getTotalPageCount() {
        return this.totalPageCount;
    }

    getCrossFeedTransform() {
        return this.crossFeedTransform;
    }

    getFeedTransform() {
        return this.feedTransform;
    }

    getImageBoxLeft() {
        return this.imageBoxLeft;
    }

    getImageBoxTop() {
        return this.imageBoxTop;
    }

    getImageBoxRight() {
        return this.imageBoxRight;
    }

    getImageBoxBottom() {
        return this.imageBoxBottom;
    }

    getAlternatePrimary() {
        return this.alternatePrimary;
    }

    getPrintQuality() {
        return this.printQuality;
    }

    getVendorIdentifier() {
        return this.vendorIdentifier;
    }

    getVendorData() {
        return this.vendorData;
    }

    getRenderingIntent() {
        return this.renderingIntent;
    }

    getPageSizeName() {
        return this.pageSizeName;
    }

    getBytesPerLine() {
        return this.bytesPerLine;
    }

    getNumColors() {
        return this.numColors;
    }

    /** Writes a PWG header containing exactly 1796 octets. */
    write(dos) {        
        writeCString(dos, PWG_RASTER_NAME); // Always the same
        writeCString(dos, this.mediaColor);
        writeCString(dos, this.mediaType);
        writeCString(dos, this.printContentOptimize);
        writeReserved(dos, 12);
        writeInt(dos, this.cutMedia);
        writeInt(dos, this.duplex);
        writeInt(dos, this.hwResolutionX);
        writeInt(dos, this.hwResolutionY);
        writeReserved(dos, 16);
        writeInt(dos, this.insertSheet);
        writeInt(dos, this.jog);
        writeInt(dos, this.leadingEdge);
        writeReserved(dos, 12);
        writeInt(dos, this.mediaPosition);
        writeInt(dos, this.mediaWeightMetric);
        writeReserved(dos, 8);
        writeInt(dos, this.numCopies);
        writeInt(dos, this.orientation);
        writeReserved(dos, 4);
        writeInt(dos, this.pageSizeX);
        writeInt(dos, this.pageSizeY);
        writeReserved(dos, 8);
        writeInt(dos, this.tumble);
        writeInt(dos, this.width);
        writeInt(dos, this.height);
        writeReserved(dos, 4);
        writeInt(dos, this.bitsPerColor);
        writeInt(dos, this.bitsPerPixel);
        writeInt(dos, this.bytesPerLine);
        writeInt(dos, this.colorOrder);
        writeInt(dos, this.colorSpace);
        writeReserved(dos, 16);
        writeInt(dos, this.numColors);
        writeReserved(dos, 28);
        writeInt(dos, this.totalPageCount);
        writeInt(dos, this.crossFeedTransform);
        writeInt(dos, this.feedTransform);
        writeInt(dos, this.imageBoxLeft);
        writeInt(dos, this.imageBoxTop);
        writeInt(dos, this.imageBoxRight);
        writeInt(dos, this.imageBoxBottom);
        writeInt(dos, this.alternatePrimary);
        writeInt(dos, this.printQuality);
        writeReserved(dos, 20);
        writeInt(dos, this.vendorIdentifier);
        writeInt(dos, this.vendorData.length);
        
        dos.write(this.vendorData, 0, this.vendorData.length);
        // Pad with 0
        writeReserved(dos, MAX_VENDOR_DATA_SIZE - this.vendorData.length);
        writeReserved(dos, 64);
        writeCString(dos, this.renderingIntent);
        writeCString(dos, this.pageSizeName);
    }

    /**
     * Read the input stream to construct a PwgHeader, throwing IOException if input data is invalid.
     *
     * The input stream MUST contain 1796 octets. It MAY contain invalid enums (which will be silently converted
     * to default values).
     */
    static read(dis) {
        // Discard the initial PwgRaster string
        let header = readCString(dis);
        if (header !== PWG_RASTER_NAME) {
            throw new Error("Header " + header + " is not " + PWG_RASTER_NAME);
        }

        // Read everything parameter-by-parameter
        let mediaColor = readCString(dis);
        let mediaType = readCString(dis);
        let printContentOptimize = readCString(dis);
        dis.skip(12);
        let cutMedia = When.from(readInt(dis));
        let duplex = toBoolean(readInt(dis));
        let hwResolutionX = readInt(dis);
        let hwResolutionY = readInt(dis);
        dis.skip(16);
        let insertSheet = toBoolean(readInt(dis));
        let jog = When.from(readInt(dis));
        let leadingEdge = Edge.from(readInt(dis));
        dis.skip(12);
        let mediaPosition = MediaPosition.from(readInt(dis));
        let mediaWeightMetric = readInt(dis);
        dis.skip(8);
        let numCopies = readInt(dis);
        let orientation = Orientation.from(readInt(dis));
        dis.skip(4);
        let pageSizeX = readInt(dis);
        let pageSizeY = readInt(dis);
        dis.skip(8);
        let tumble = toBoolean(readInt(dis));
        let width = readInt(dis);
        let height = readInt(dis);
        dis.skip(4);
        let bitsPerColor = readInt(dis);
        let bitsPerPixel = readInt(dis);
        dis.skip(4); // bytesPerLine (ignore)
        let colorOrder = ColorOrder.from(readInt(dis));
        let colorSpace = ColorSpace.from(readInt(dis));
        dis.skip(16);
        dis.skip(4); // numColors (ignore)
        dis.skip(28); // Space after numColors
        let totalPageCount = readInt(dis);
        let crossFeedTransform = readInt(dis);
        let feedTransform = readInt(dis);
        let imageBoxLeft = readInt(dis);
        let imageBoxTop = readInt(dis);
        let imageBoxRight = readInt(dis);
        let imageBoxBottom = readInt(dis);
        let alternatePrimary = readInt(dis);
        let printQuality = PrintQuality.from(readInt(dis));
        dis.skip(20);
        let vendorIdentifier = readInt(dis);
        let vendorDataLength = readInt(dis);
        let vendorData = Buffer.alloc(vendorDataLength);
        dis.read(vendorData);
        dis.skip(64 + (MAX_VENDOR_DATA_SIZE - vendorDataLength));
        let renderingIntent = readCString(dis);
        let pageSizeName = readCString(dis);

        return new PwgHeader(
            mediaColor,
            mediaType,
            printContentOptimize,
            cutMedia,
            duplex,
            hwResolutionX,
            hwResolutionY,
            insertSheet,
            jog,
            leadingEdge,
            mediaPosition,
            mediaWeightMetric,
            numCopies,
            orientation,
            pageSizeX,
            pageSizeY,
            tumble,
            width,
            height,
            bitsPerColor,
            bitsPerPixel,
            colorOrder,
            colorSpace,
            totalPageCount,
            crossFeedTransform,
            feedTransform,
            imageBoxLeft,
            imageBoxTop,
            imageBoxRight,
            imageBoxBottom,
            alternatePrimary,
            printQuality,
            vendorIdentifier,
            vendorData,
            renderingIntent,
            pageSizeName
        );
    }
}

module.exports = {
    PwgHeaderBuilder: Builder,
    PwgHeader,
}