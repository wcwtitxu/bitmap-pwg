const {
    OutputSettings,
} = require('./output-settings');
const {
    Sides,
    MediaSource,
} = require('./enum');
const {
    PDLColorSpace,
} = require('./pdl-colorspace');
const {
    PwgWriter,
} = require('./pwg-writer');
const { BytesOutputStream, BytesInputStream } = require('./bytes-stream');
const { RenderablePage } = require('./renderable-page');
const { RenderableDocument } = require('./renderable-document');
const { PwgSettings } = require('./pwg-settings');

const RED_COEFFICIENT = 0.2126;
const GREEN_COEFFICIENT = 0.7512;
const BLUE_COEFFICIENT = 0.0722;

// 对外只有2个选项
const ColorSpace = {
    RGB: PDLColorSpace.Rgb,
    GRAY: PDLColorSpace.Grayscale,
};

function saveRenderableDocumentAsPWG(
    renderableDocument,
    colorSpace,
    outputStream
) {
    const outputSettings = new OutputSettings(colorSpace, Sides.oneSided, MediaSource.auto, null, false);
    const caps = new PwgSettings(outputSettings);
    const writer = new PwgWriter(outputStream, caps, (page, header) => {
        // header.pageSizeName = 'iso_a4_210x297mm';
        return header;
    });
    writer.write(renderableDocument);
    return writer.outputStream.toBytes();
}

/**
 * 把图片编码成 pwg 格式
 * @param {number} width 图像宽度
 * @param {number} height 图像高度
 * @param {ColorSpace} colorSpace
 * @param {Function} getPixelData (x, y) => ({ r, g, b}))
 * @param {number} dpi 标记在 pwg 文件头中
 * @returns {Buffer} pwg 数据
 */
function encodePWG(width, height, colorSpace, getPixelData, dpi) {
    const outputStream = new BytesOutputStream();
    const renderablePage = new RenderablePage(width, height);
    renderablePage.render = (yOffset, swathHeight, colorSpace, byteArray) => {
        let byteIndex = 0;
        for (let y = yOffset; y < (yOffset + swathHeight); y++) {
            for (let x = 0; x < width; x++) {
                const pixel = getPixelData(x, y);
                const { r, g, b} = pixel;
                if (colorSpace == PDLColorSpace.Grayscale) {
                    // 转黑白
                    byteArray[byteIndex++] = (
                        RED_COEFFICIENT * r +
                        GREEN_COEFFICIENT * g +
                        BLUE_COEFFICIENT * b
                    );
                } else {
                    byteArray[byteIndex++] = r;
                    byteArray[byteIndex++] = g;
                    byteArray[byteIndex++] = b;
                }
            }
        }
    };
    const pages = [renderablePage];

    const renderableDocument = new RenderableDocument();
    renderableDocument.getPages = () => pages;
    renderableDocument.dpi = dpi;

    const pwgBytes = saveRenderableDocumentAsPWG(renderableDocument, colorSpace, outputStream);
    return pwgBytes;
}

module.exports = {
    encodePWG,
    ColorSpace,
};
