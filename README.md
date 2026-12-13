
代码移植自 HP 公司的 Java 项目 JIPP：
见：https://github.com/HPInc/jipp


用于将位图数据编码为 pwg(image/pwg-raster) 光栅化文件。

##前端使用例子：
```
const canvas = document.createElement('canvas');
const img = document.createElement('img');
img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const bitmap = ctx.getImageData(0, 0, img.width, img.height).data;
    const getPixelData = (x, y) => {
        const pixel = x + y * img.width;
        const i = pixel * 4; // 4, canvas 获取的数据是 rgba 4 byte
        return {
            r: bitmap[i],
            g: bitmap[i + 1],
            b: bitmap[i + 2],
        };
    };

    const dpi = 300;
    // const { encodePWG, ColorSpace } = require('bitmap-to-pwg');
    const pwgData = encodePWG(img.width, img.height, ColorSpace.RGB, getPixelData, dpi);
    // 后续处理...
    // 如：通过 ipp 发送到打印机
};
img.src = './test.png';
```


多页文档
```
async function main() {
    const srcList = ['./test1.png', './test2.png'];
    const imgs = await Promise.all(srcList.map(src => new Promise(
        (resolve) => {
            const img = document.createElement('img');
            img.src = src;
            img.onload = () => { resolve(img) };
        }
    )));
    const pages = imgs.map(
        (img) => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const bitmap = ctx.getImageData(0, 0, img.width, img.height).data;
            const getPixelData = (x, y) => {
                const pixel = x + y * img.width;
                const i = pixel * 4; // 4, canvas 获取的数据是 rgba 4 byte
                return {
                    r: bitmap[i],
                    g: bitmap[i + 1],
                    b: bitmap[i + 2],
                };
            };
            return { width: img.width, height: img.height, getPixelData };
        }
    );

    const dpi = 300;
    // const { encodePages, ColorSpace } = require('bitmap-to-pwg');
    const pwgData = encodePages(pages, ColorSpace.RGB, dpi);
}
main();
```
