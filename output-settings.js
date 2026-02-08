// © Copyright 2018 - 2020 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    Sides,
    MediaSource,
} = require('./enum');
const {
    PDLColorSpace,
} = require('./pdl-colorspace');
const { getType } = require('./util');

/** Generic output settings which may be required for any Page Description Language. */
class OutputSettings {
    /** Color space. */
    colorSpace = PDLColorSpace.Rgb;
    /** Two-sided printing selection, a keyword from [Sides]. */
    sides = Sides.oneSided;
    /** The media source to use, a keyword from [MediaSource]. */
    source = MediaSource.auto;
    /** The level of print quality to use, or null for default. */
    quality;
    /** True if page order should be reversed (due to face-up output). */
    reversed = false;
    /**
     * Set the number of copies required.
     *
     * Note: if this is set for an IPP job, substitute [Types.copies] to 1 and [Types.jobPagesPerSet] to an
     * appropriate value (see [PclmWriter.calculateJobPagesPerSet] for PCLM and document size for PWG raster).
     */
    copies = 1;
    /** Job Pages Per Set value when copies not supported, used for backside page transformation logic  */
    jobPagesPerSet;

    constructor(
        colorSpace,
        sides,
        source,
        quality,
        reversed,
        copies,
        jobPagesPerSet
    ) {
        const keys = 'colorSpace,sides,source,quality,reversed,copies,jobPagesPerSet'.split(',');
        const values = [colorSpace,sides,source,quality,reversed,copies,jobPagesPerSet];
        for (let i=0; i<keys.length; i++) {
            const key = keys[i];
            const value = values[i];
            const type = getType(value);
            if (type !== 'undefined' && type !== 'null') {
                this[key] = value;
            }
        }
    }
}

module.exports = {
    OutputSettings,
};
