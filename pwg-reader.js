// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    RenderablePage,
} = require('./renderable-page');
const {
    RenderableDocument
} = require('./renderable-document');
const {
    BytesInputStream,
    BytesOutputStream,
    TeeInputStream,
    nullOutputStream,
} = require('./bytes-stream');
const {
    ColorSpace,
} = require('./enum');
const {
    PDLColorSpace,
} = require('./pdl-colorspace');
const {
    PwgWriter,
} = require('./pwg-writer');
const {
    PwgHeader,
} = require('./pwg-header');


/**
 * A single page from a PWG-Raster document
 */
class PwgPage extends RenderablePage {
    header;
    pageBytes;

    /**
     * Constructor for PwgPage
     * @param header the page header
     * @param pageBytes the page data bytes
     */
    constructor(header, pageBytes) {
        super(header.getWidth(), header.getHeight());
        this.header = header;
        this.pageBytes = pageBytes;
    }

    /**
     * Get the page header
     * @return the PwgHeader
     */
    getHeader() {
        return this.header;
    }

    render(yOffset, swathHeight, colorSpace, byteArray) {
        const input = new BytesInputStream(this.pageBytes);
        const header = this.header;
        const packBits = header.packBits;
        packBits.decode(input, nullOutputStream, yOffset);
        if (ColorSpace.from(colorSpace) == header.getColorSpace()) {
            // Decode directly to the target byte array
            let pixelOutput = new BytesOutputStream();
            packBits.decode(input, pixelOutput, swathHeight);
            const data = pixelOutput.toBytes();
            data.copy(byteArray, 0, 0, data.length);
        } else {
            // Decode into an intermediate buffer, then convert
            let pixelOutput = new BytesOutputStream();
            packBits.decode(input, pixelOutput, swathHeight);
            let os = new BytesOutputStream();
            PDLColorSpace.convert(
                new BytesInputStream(pixelOutput.toBytes()),
                os,
                PDLColorSpace.fromPwgColorSpace(header.getColorSpace()),
                colorSpace,
            );
            const data = os.toBytes();
            data.copy(byteArray, 0, 0, Math.min(byteArray.length, data.length));
        }
    }
}

/**
 * A document sourced from PWG-Raster input. {@link RenderablePage} objects produced by this document can
 * be assumed to be {@link PwgPage} objects.
 */
class PwgDocument {
    _dpi = -1;
    pages = [];

    /**
     * Internal constructor for PwgDocument
     * @param input the data input stream to read from
     * @throws IOException if there is an error reading the document
     */
    constructor(input) {
        const magicNumbers = Buffer.alloc(PwgWriter.MAGIC_NUMBER.length);
        input.read(magicNumbers);
        
        if (PwgWriter.MAGIC_NUMBER.toString() != magicNumbers.toString()) {
            throw new Error(
                "Expected MAGIC_NUMBER " + PwgWriter.MAGIC_NUMBER.toString() + " but read " +
                    magicNumbers.toString()
            );
        }

        const headerBytes = Buffer.alloc(PwgHeader.HEADER_SIZE);
        while (input.read(headerBytes) != -1) {
            const header = this.readValidHeader(headerBytes);
            this.pages.push(this.readPwgPage(header, input));
        }
    }

    getDpi() {
        return this._dpi;
    }

    getPages() {
        return this.pages;
    }

    /**
     * Read and validate a PWG header
     * @param headerBytes the header bytes to read
     * @return the validated PwgHeader
     * @throws IOException if the header is invalid
     */
    readValidHeader(headerBytes) {
        const header = PwgHeader.read(new BytesInputStream(headerBytes));
        if (header.getHwResolutionX() != header.getHwResolutionY()) {
            throw new Error("Non-square resolutions not supported");
        }
        if (this._dpi != -1 && this._dpi != header.getHwResolutionX()) {
            throw new Error("All pages must have the same resolution (found " + this._dpi + 
                " and " + header.getHwResolutionX() + ")");
        }
        this._dpi = header.getHwResolutionX();
        return header;
    }

    /**
     * Read a PWG page from input
     * @param header the page header
     * @param input the input stream to read from
     * @return the PwgPage
     * @throws IOException if there is an error reading the page
     */
    readPwgPage(header, input) {
        const pageBytes = new BytesOutputStream();
        // Decode and throw away input
        header.packBits.decode(new TeeInputStream(input, pageBytes), nullOutputStream, header.getHeight());
        return new PwgPage(header, pageBytes.toBytes());
    }
}


/**
 * An {@link InputStream} that can read a {@link RenderableDocument} from PWG-Raster input
 */
class PwgReader {
    inputStream;
    /**
     * Constructor for PwgReader
     * @param inputStream the input stream to read from
     */
    constructor(inputStream) {
        this.inputStream = inputStream;
    }

    /**
     * Return a {@link PwgDocument} from input, throwing IOException for unrecoverable parsing errors.
     * @return a PwgDocument
     * @throws IOException if there is an error reading the document
     */
    readDocument() {
        return new PwgDocument(this.inputStream);
    }
}

module.exports = {
    PwgPage,
    PwgDocument,
    PwgReader,
};
