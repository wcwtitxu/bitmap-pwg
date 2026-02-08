// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    RenderableDocument,
} = require('./renderable-document');
const {
    RenderablePage,
} = require('./renderable-page');
const {
    PwgSettings,
} = require('./pwg-settings');
const { BytesOutputStream, BytesInputStream } = require('./bytes-stream');

/**
 * An {@link OutputStream} that can write a {@link RenderableDocument} in PWG-Raster format.
 */
class PwgWriter {
    
    static MAGIC_NUMBER = Buffer.from("RaS2");
    
    // Pack and encode only this many lines at a time to conserve RAM
    static MAX_SWATH_HEIGHT = 64;
    
    settings;
    
    /** Supply a converter here if you would like to return a customized header. */
    headerCustomizer;

    outputStream;
    
    /**
     * Constructor with all parameters.
     *
     * @param outputStream The output stream to write to
     * @param settings The PWG settings
     * @param headerCustomizer Function to customize headers
     */
    constructor(
            outputStream,
            settings,
            headerCustomizer) {
        this.outputStream = outputStream;
        if (!settings) {
            settings = new PwgSettings();
        }
        this.settings = settings;
        if (!headerCustomizer) {
            headerCustomizer = (page, header) => header;
        }
        this.headerCustomizer = headerCustomizer;
    }
    
    /** Write a document to this outputStream. */
    write(doc) {
        this.outputStream.write(PwgWriter.MAGIC_NUMBER);
        
        // Map pages with transformations
        const docPages = doc.mapPages(doc => {
            const transformedPages = [];
            let num = 0;
            for (let page of doc.getPages()) {
                const header = this.settings.buildHeader(doc, page, num);
                const feedTransform = header.getFeedTransform();
                const crossFeedTransform = header.getCrossFeedTransform();
                
                let transformedPage;
                if (feedTransform == -1 && crossFeedTransform == -1) {
                    transformedPage = page.rotated();
                } else if (feedTransform == 1 && crossFeedTransform == -1) {
                    transformedPage = page.flipX();
                } else if (feedTransform == -1 && crossFeedTransform == 1) {
                    transformedPage = page.flipY();
                } else {
                    transformedPage = page;
                }
                transformedPages.push(transformedPage);
                num++;
            }
            return transformedPages;
        });
        
        // Handle sides
        const handledPages = docPages.handleSides(this.settings.output, this.settings.allowPadding);
        
        // Process each page
        let pageNum = 0;
        const pages = handledPages.getPages();
        for (let page of pages) {
            const header = this.headerCustomizer(page, this.settings.buildHeader(doc, page, pageNum));
            header.totalPageCount = pages.length;
            header.hwResolutionX = doc.dpi;
            header.hwResolutionY = doc.dpi;
            header.write(this.outputStream);
            this.writePageContent(page, header);
            pageNum++;
        }
    }
    
    writePageContent(page, header) {
        // Pack and write the content bytes
        let yOffset = 0;
        let size = 0;
        let byteArray = null;
        
        const outputColor = this.settings.output.colorSpace;
        while (yOffset < page.heightPixels) {
            const height = Math.min(PwgWriter.MAX_SWATH_HEIGHT, page.heightPixels - yOffset);
            const renderSize = page.renderSize(height, outputColor);
            
            if (!byteArray || byteArray.length != renderSize) {
                byteArray = Buffer.alloc(renderSize);
            }
            
            page.render(yOffset, height, outputColor, byteArray);
            const encodedBytes = new BytesOutputStream();
            header.packBits.encode(new BytesInputStream(byteArray), encodedBytes);
            const data = encodedBytes.toBytes();
            this.outputStream.write(data);
            size += data.length;
            yOffset += height;
        }
    }
}

module.exports = {
    PwgWriter,
};
