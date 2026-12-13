const fs = require('fs');
const { BytesInputStream } = require('./bytes-stream');
const { PwgReader } = require('./pwg-reader');
const { encodePages, ColorSpace } = require('./index');
const { PDLColorSpace } = require('./pdl-colorspace');

const DPI = 300;
const RED_COEFFICIENT = 0.2126;
const GREEN_COEFFICIENT = 0.7512;
const BLUE_COEFFICIENT = 0.0722;

function saveRenderableDocumentAsPWG(
    renderableDocument,
    colorSpace,
    outputStream
) {
    const outputSettings = new OutputSettings(colorSpace, Sides.oneSided, MediaSource.auto, null, false);
    const caps = new PwgSettings(outputSettings);
    const writer = new PwgWriter(outputStream, caps, (page, header) => {
        header.pageSizeName = 'iso_a4_210x297mm';
        return header;
    });
    writer.write(renderableDocument);
    return writer.outputStream.toBytes();
}

function main() {
    /*
    
    */
   /*
    let bitmap = '00F0000F000FFF00FFF0FFFFFFFFFF';
    bitmap = bitmap.replace(/./g,'$&$&$&$&$&$&FF');
    bitmap = Buffer.from(bitmap, 'hex');

    const width = 5;
    const height = 6;
    */
    let bitmap = fs.readFileSync("../300dpi-bitmap-base64.txt");
    bitmap = bitmap.toString();
    bitmap = Buffer.from(bitmap, 'base64');
    
    const width = 2480;
    const height = 3508;
    
    
    const getPixelData = (x, y) => {
        const pixel = x + y * width;
        const i = pixel * 3;
        return {
            r: bitmap[i],
            g: bitmap[i + 1],
            b: bitmap[i + 2],
        }
    };
    let pwgBytes = encodePages([{ width, height, getPixelData }, { width, height, getPixelData, rotated:true }], ColorSpace.GRAY, 300);

    fs.writeFileSync('./res/2page-300dpi.pwg', pwgBytes);

    // pwgBytes = fs.readFileSync('./document-a4-srgb-8-150dpi.pwg');


    /*
    const reader = new PwgReader(new BytesInputStream(pwgBytes));
    const doc = reader.readDocument();
    const ps = doc.getPages();
    
    console.log(ps[0].header.getWidth(), ps[0].header.getHeight());
    const buf = Buffer.alloc(3 * ps[0].header.getWidth() * height);
    ps[0].render(0, height, colorSpace, buf);
    */
}



function main2() {
    let bitmap = fs.readFileSync("./res/300dpi-bitmap-base64.txt");
    bitmap = bitmap.toString();
    bitmap = Buffer.from(bitmap, 'base64');
    
    const width = 2480;
    const height = 3508;
    console.log(bitmap.length, width*height*3);

    const outputStream = new BytesOutputStream();
    const colorSpace = PDLColorSpace.Rgb; // PDLColorSpace.Grayscale;

    const pages = [];
    const renderablePage = new RenderablePage(width, height);
    renderablePage.render = (yOffset, swathHeight, colorSpace, byteArray) => {
        let r, g, b;
        let byteIndex = 0;
        for (let y = yOffset; y < (yOffset + swathHeight); y++) {
            for (let x = 0; x < width; x++) {
                const pixel = x + y * width;
                const idx = pixel * 3;
                r = bitmap[idx];
                g = bitmap[idx + 1];
                b = bitmap[idx + 2];
                if (colorSpace == PDLColorSpace.Grayscale) {
                    // 转黑白
                    byteArray[byteIndex++] = (
                        RED_COEFFICIENT * red +
                        GREEN_COEFFICIENT * green +
                        BLUE_COEFFICIENT * blue
                    );
                } else {
                    byteArray[byteIndex++] = r;
                    byteArray[byteIndex++] = g;
                    byteArray[byteIndex++] = b;
                }
            }
        }
    };
    pages.push(renderablePage);
    // 第2页， 一般打印机内存不大，用于打印的话，不建议发送多页在一个 pwg 文件中
    // pages.push(renderablePage);

    const renderableDocument = new RenderableDocument();
    renderableDocument.getPages = () => {
        return pages;
    };
    renderableDocument.dpi = DPI;

    let pwgBytes = saveRenderableDocumentAsPWG(renderableDocument, colorSpace, outputStream);

    fs.writeFileSync('./res/300dpi.pwg', pwgBytes);
}

function decode() {
    const pwgBytes = fs.readFileSync('./res/document-a4-srgb-8-150dpi.pwg');

    const reader = new PwgReader(new BytesInputStream(pwgBytes));
    const doc = reader.readDocument();
    const [page] = doc.getPages();
    
    const header = page.header;
    const width = header.getWidth();
    const height = header.getHeight();
    console.log(width, height);
    const buf = Buffer.alloc(3 * width * height);
    page.render(0, height, PDLColorSpace.Rgb, buf);
}

main();
