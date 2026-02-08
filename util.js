

function getType(a) {
    return null === a
        ? 'null'
        : void 0 === a
            ? 'undefined'
            : Object.prototype.toString.call(a).slice(8, -1)
                .toLowerCase()
        ;
}

function isOdd(n) {
    return (n % 2) === 1;
}

function isEven(n) {
    return (n % 2) === 0;
}

module.exports = {
    getType,
    isOdd,
    isEven,
};
