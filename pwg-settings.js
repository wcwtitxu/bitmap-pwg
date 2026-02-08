// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    OutputSettings
} = require('./output-settings');
const {
    Orientation,
    PrintQuality,
    MediaSource,
    Sides,
    PwgRasterDocumentSheetBack,
} = require('./enum');
const {
    PDLColorSpace,
} = require('./pdl-colorspace');
const {
    isOdd,
    isEven,
    getType,
} = require('./util');
const {
    PwgHeader,
    PwgHeaderBuilder,
} = require('./pwg-header');
const { BITS_PER_BYTE } = require('./pack-bits');


const POINTS_PER_INCH = 72;

/** Used to look up the correct feed transformation */
class PwgFeedTransform {
    crossFeedTransform;
    feedTransform;
    constructor(crossFeedTransform, feedTransform) {
        this.crossFeedTransform = crossFeedTransform;
        this.feedTransform = feedTransform;
    }

    static default = new PwgFeedTransform(1, 1);
    static transforms = {
        [`${Sides.twoSidedLongEdge},${PwgRasterDocumentSheetBack.flipped}`]: new PwgFeedTransform(1, -1),
        [`${Sides.twoSidedLongEdge},${PwgRasterDocumentSheetBack.rotated}`]: new PwgFeedTransform(-1, -1),
        [`${Sides.twoSidedShortEdge},${PwgRasterDocumentSheetBack.flipped}`]: new PwgFeedTransform(-1, 1),
        [`${Sides.twoSidedShortEdge},${PwgRasterDocumentSheetBack.manualTumble}`]: new PwgFeedTransform(-1, -1)
    };
    /** Return the correct transform given a 0-based page number, sides mode, and sheet-back requirements. */
    static lookup(pageNumber, sides, sheetBack, jobPagesPerSet) {
        let adjustedPageNumber = pageNumber;
        if (isOdd(jobPagesPerSet) && isOdd(pageNumber / jobPagesPerSet) && sides != Sides.oneSided) {
            adjustedPageNumber = pageNumber + 1;
        }
        if (isEven(adjustedPageNumber)) {
            return PwgFeedTransform.default;
        }
        return PwgFeedTransform.transforms[`${sides},${sheetBack}`] || PwgFeedTransform.default;
    }
}

/**
 * Provide settings for PWG-Raster output.
 */
class PwgSettings {
    /** Ordinary output settings. */
    output = new OutputSettings();

    /** The coordinate system requested for the back side of two-sided sheets, from [PwgRasterDocumentSheetBack]. */
    sheetBack = PwgRasterDocumentSheetBack.normal;

    /** The orientation used when printing the current job. */
    orientation = Orientation.portrait;

    /**
     * True to add blank page padding for two-sided odd-page-count jobs, or false if the destination knows how to pad
     * them (for example it supports `job-pages-per-set`).
     */
    allowPadding = true;

    /** The calculated [PwgHeader.MediaPosition] for these settings. */
    pwgMediaPosition;
    /** The calculated [PwgHeader.ColorSpace] for these settings. */
    pwgColorSpace;
    /** The calculated [PwgHeader.PrintQuality] for these settings. */
    pwgPrintQuality;

    constructor(
        output,
        sheetBack,
        orientation,
        allowPadding,
    ) {
        const keys = 'output,sheetBack,orientation,allowPadding'.split(',');
        const values = [output,sheetBack,orientation,allowPadding];
        for (let i=0; i<keys.length; i++) {
            const key = keys[i];
            const value = values[i];
            const type = getType(value);
            if (type !== 'undefined' && type !== 'null') {
                this[key] = value;
            }
        }
        /** The calculated [PwgHeader.MediaPosition] for these settings. */
        this.pwgMediaPosition = MediaSource.toPwgMediaPosition(this.output.source);

        /** The calculated [PwgHeader.ColorSpace] for these settings. */
        this.pwgColorSpace = PDLColorSpace.toPwgColorSpace(this.output.colorSpace);

        /** The calculated [PwgHeader.PrintQuality] for these settings. */
        this.pwgPrintQuality = output.quality || PrintQuality.Default;
    }

    /**
     * Build a [PwgHeader] from current settings.
     */
    buildHeader(
        doc,
        page,
        /** 0-based page number. */
        pageNumber
    ) {
        const output = this.output;
        const transform = PwgFeedTransform.lookup(pageNumber, output.sides, this.sheetBack, output.jobPagesPerSet);
        
        const hwResolutionX = doc.dpi;
        const hwResolutionY = doc.dpi;
        const orientation = this.orientation;
        const pageSizeX = page.widthPixels * POINTS_PER_INCH / doc.dpi;
        const pageSizeY = page.heightPixels * POINTS_PER_INCH / doc.dpi;
        const width = page.widthPixels;
        const height = page.heightPixels;
        const bitsPerColor = BITS_PER_BYTE;
        const bitsPerPixel = output.colorSpace * BITS_PER_BYTE;
        const colorSpace = this.pwgColorSpace;
        const duplex = output.sides != Sides.oneSided;
        const tumble = output.sides == Sides.twoSidedShortEdge;
        const mediaPosition = this.pwgMediaPosition;
        const printQuality = this.pwgPrintQuality;
        const feedTransform = transform.feedTransform;
        const crossFeedTransform = transform.crossFeedTransform;
        const keys = 'hwResolutionX,hwResolutionY,orientation,pageSizeX,pageSizeY,width,height,bitsPerColor,bitsPerPixel,colorSpace,duplex,tumble,mediaPosition,printQuality,feedTransform,crossFeedTransform'.split(',');
        const values = [hwResolutionX,hwResolutionY,orientation,pageSizeX,pageSizeY,width,height,bitsPerColor,bitsPerPixel,colorSpace,duplex,tumble,mediaPosition,printQuality,feedTransform,crossFeedTransform];
        const builder = new PwgHeaderBuilder();
        for (let i=0; i<keys.length; i++) {
            const key = keys[i];
            const value = values[i];
            const type = getType(value);
            if (type !== 'undefined' && type !== 'null') {
                builder[key] = value;
            }
        }

        return builder.build();
    }

    /*
        private fun Orientation.toPwgOrientation(): PwgHeader.Orientation =
            when (this) {
                Orientation.portrait -> PwgHeader.Orientation.Portrait
                Orientation.reversePortrait -> PwgHeader.Orientation.ReversePortrait
                Orientation.landscape -> PwgHeader.Orientation.Landscape
                Orientation.reverseLandscape -> PwgHeader.Orientation.ReverseLandscape
                else -> PwgHeader.Orientation.Portrait
            }
    */
}

module.exports = {
    PwgSettings,
    POINTS_PER_INCH,
};
