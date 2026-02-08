// © Copyright 2018 - 2021 HP Development Company, L.P.
// SPDX-License-Identifier: MIT

const {
    RenderablePage
} = require('./renderable-page');
const {
    Sides,
} = require('./enum');
const {
    isOdd,
} = require('./util');


/** A document, consisting of a collection of [RenderablePage] objects. */
class RenderableDocument {
    /** Dots-per-inch used when rendering this document. */
    dpi;

    /** Return a new [RenderableDocument] from this one after transforming its pages. */
    mapPages(
        transform/* (RenderableDocument) -> Iterable<RenderablePage> */
    ) {
        const doc = this;
        const newDoc = new RenderableDocument();
        newDoc.dpi = doc.dpi;
        const pages = transform(doc);
        newDoc.getPages = () => pages;
        return newDoc;
    };

    /**
     * Return a document with any necessary page insertions or re-orderings for two-sided output, padding if necessary
     * if `allowPadding` is true.
     */
    handleSides(
        settings/* OutputSettings */,
        allowPadding/* Boolean */,
    ) {
        let doc = this;
        if (settings.sides !== Sides.oneSided) {
            doc = doc.handleSidesExtraBlank(allowPadding);
        }
        return doc.handleReversed(settings).handleCopies(settings.copies);
    };

    /** For a two-sided output document, return a document with an extra blank page added if necessary. */
    handleSidesExtraBlank(allowPadding) {
        if (allowPadding && isOdd(this.count())) {
            return this.mapPages((doc) => {
                const pages = doc.getPages();
                let last = pages[pages.length - 1];
                pages.push(last.blank());
                return pages;
            });
        }
        return this;
    }

    /** For any document, return a document with the correct stacking order. */
    handleReversed(settings) {
        if (settings.reversed) {
            return this.mapPages((doc) => {
                const pages = doc.getPages();
                pages.reversed();
                return pages;
            });
        }
        return this;
    }

    handleCopies(count) {
        if (count <= 1) {
            return this;
        }
        return this.mapPages((doc) => {
            const pages = doc.getPages();
            let a = [];
            for (let i=0; i<count; i++) {
                a = a.concat(pages);
            }
            return a;
        });
    }
}

module.exports = {
    RenderableDocument,
};
