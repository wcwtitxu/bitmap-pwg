// © Copyright 2018 - 2024 HP Development Company, L.P.
// SPDX-License-Identifier: MIT
const fs = require('fs');
const { BytesInputStream, BytesOutputStream } = require(`./bytes-stream`);
const { PackBits } = require('./pack-bits');

const HEADER_SIZE = 1796;

function contentEquals(array1, array2) {
    if (array1.length != array2.length) return false;
    for (let i = 0; i < array1.length; i++) {
        if (array1[i] != array2[i]) return false;
    }
    return true;
}
function assertArrayEquals(a, b) {
    if (!contentEquals(a, b)) {
        throw new Error('array content not equals', a, b);
    }
}
function assertEquals(a, b) {
    if (a != b) {
        throw new Error('variant content not equals', a, b);
    }
}
function readInt(dis) {
    const a = dis.read();
    const b = dis.read();
    const c = dis.read();
    const d = dis.read();
    return (a << 24) | (b << 16) | (c << 8) | d;
}

function readNullString(inputs, byteCount) {
    let bytes = Buffer.alloc(byteCount);
    inputs.read(bytes);
    for (let i = 0; i < byteCount; i++) {
        if (bytes[i] == 0) {
            return bytes.subarray(0, i).toString('utf-8');
        }
    }
    return bytes.toString('utf-8');
}

function validatePwg(inputs) {
    let word = Buffer.alloc(4);
    inputs.read(word);
    assertArrayEquals(Buffer.from(`RaS2`), word)

    // Until we run out of pages
    while (true) {
        let header = Buffer.alloc(HEADER_SIZE);
        let bytesRead = inputs.read(header);
        if (bytesRead == -1) return;
        assertEquals(HEADER_SIZE, bytesRead);
        inputs = new BytesInputStream(header);
        assertEquals(`PwgRaster`, readNullString(inputs, 64))
        let mediaColor = readNullString(inputs, 64)
        let mediaType = readNullString(inputs, 64)
        let printContentOptimize = readNullString(inputs, 64)
        inputs.skip(12)
        let cutMedia = readInt(inputs)
        console.log(`mediaColor=${mediaColor}, mediaType=${mediaType}, optimize=${printContentOptimize}, cutMedia=${cutMedia}`)
        let duplex = readInt(inputs)
        let resolutionX = readInt(inputs)
        let resolutionY = readInt(inputs)
        // Resolution in dpi
        console.log(`duplex=${duplex}, resolutionX=${resolutionX}, resolutionY=${resolutionY}`)
        inputs.skip(16)
        let insertSheet = readInt(inputs)
        let jog = readInt(inputs)
        let leadingEdge = readInt(inputs)
        console.log(`insertSheet=${insertSheet}, jog=${jog}, leadingEdge=${leadingEdge}`)
        inputs.skip(12)
        let mediaPosition = readInt(inputs)
        let mediaWeight = readInt(inputs)
        console.log(`mediaPosition=${mediaPosition}, mediaWeight=${mediaWeight}`)
        inputs.skip(8)
        let numCopies = readInt(inputs)
        let orientation = readInt(inputs)
        inputs.skip(4)
        // Sizes in points
        let pageSizeX = readInt(inputs)
        let pageSizeY = readInt(inputs)
        console.log(`numCopies=${numCopies}, orientation=${orientation}, pageSizeX=${pageSizeX}, pageSizeY=${pageSizeY}`)
        inputs.skip(8)
        let tumble = readInt(inputs)
        let width = readInt(inputs)
        let height = readInt(inputs)
        console.log(`tumble=${tumble}, width=${width}, height=${height}`)
        inputs.skip(4)
        let bitsPerColor = readInt(inputs)
        let bitsPerPixel = readInt(inputs)
        let bytesPerLine = readInt(inputs)
        let colorOrder = readInt(inputs)
        // Color space: 19 = sRGB color, 18 is sRGB grayscale
        let colorSpace = readInt(inputs)
        console.log(`bitsPerColor=${bitsPerColor}, bitsPerPixel=${bitsPerPixel}, bytesPerLine=${bytesPerLine}, colorOrder=${colorOrder}, colorSpace=${colorSpace}`)
        inputs.skip(16)
        let numColors = readInt(inputs)
        inputs.skip(28)
        let totalPageCount = readInt(inputs)
        let crossFeedTransform = readInt(inputs)
        let feedTransform = readInt(inputs)
        console.log(`numColors=${numColors}, totalPageCount=${totalPageCount}, crossFeedTransform=${crossFeedTransform}, feedTransform=${feedTransform}`)

        let imageBoxLeft = readInt(inputs)
        let imageBoxTop = readInt(inputs)
        let imageBoxRight = readInt(inputs)
        let imageBoxBottom = readInt(inputs)
        console.log(`imageBoxLeft=${imageBoxLeft}, imageBoxTop=${imageBoxTop}, imageBoxRight=${imageBoxRight}, imageBoxBottom=${imageBoxBottom}`)

        let alternatePrimary = readInt(inputs)
        let printQuality = readInt(inputs)
        inputs.skip(20)
        let vendorIdentifier = readInt(inputs)
        let vendorLength = readInt(inputs)
        console.log(`alternatePrimary=${alternatePrimary}, printQuality=${printQuality}, vendorIdentifier=${vendorIdentifier}, vendorLength=${vendorLength}`)

        inputs.skip(1088) // Vendor data
        inputs.skip(64) // Reserved
        let renderingIntent = readNullString(inputs, 64)
        let pageSizeName = readNullString(inputs, 64)

        console.log(`renderingIntent=${renderingIntent}, pageSizeName=${pageSizeName}`)

        let imageBytes = new BytesOutputStream();
        new PackBits(bitsPerPixel, width).decode(inputs, imageBytes, height);
        console.log(imageBytes.toBytes().toString().slice(0, 200));
        assertEquals(width * height, imageBytes.size() / (bitsPerPixel / 8));
    }
}

function main() {
    const pwgBytes = fs.readFileSync('./a.pwg');
    validatePwg(new BytesInputStream(pwgBytes));
}

main();


/*
mediaColor=, mediaType=, optimize=, cutMedia=0
duplex=0, resolutionX=150, resolutionY=150
insertSheet=0, jog=0, leadingEdge=0
mediaPosition=0, mediaWeight=0
numCopies=0, orientation=0, pageSizeX=595, pageSizeY=841
tumble=0, width=1240, height=1753
bitsPerColor=8, bitsPerPixel=24, bytesPerLine=3720, colorOrder=0, colorSpace=19
numColors=3, totalPageCount=4, crossFeedTransform=1, feedTransform=1
imageBoxLeft=0, imageBoxTop=0, imageBoxRight=0, imageBoxBottom=0
alternatePrimary=16777215, printQuality=0, vendorIdentifier=0, vendorLength=0
renderingIntent=, pageSizeName=iso_a4_210x297mm
*/