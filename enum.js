
const When = {
    Never: 0,
	AfterDocument: 1,
	AfterJob: 2,
	AfterSet: 3,
	AfterPage: 4,
	default: 0,
};

const Edge = {
	ShortEdgeFirst: 0,
	LongEdgeFirst: 1,
	default: 0,
};

const ColorOrder = {
    Chunky: 0,
	default: 0,
};

const Orientation = {
    Portrait: 0,
    Landscape: 1,
    ReversePortrait: 2,
    ReverseLandscape: 3,
	None: 4,
	default: 0,
};

const ColorSpace = {
    Rgb: 1,
    Black: 3,
    Cmyk: 6,
    Sgray: 18,
    Srgb: 19,
    AdobeRgb: 20,
    Device1: 48,
    Device2: 49,
    Device3: 50,
    Device4: 51,
    Device5: 52,
    Device6: 53,
    Device7: 54,
    Device8: 55,
    Device9: 56,
    Device10: 57,
    Device11: 58,
    Device12: 59,
    Device13: 60,
    Device14: 61,
    Device15: 62,
	default: 19, // srgb
};

const MediaPosition = {
	Auto: 0,
	Main: 1,
	Alternate: 2,
	LargeCapacity: 3,
	Manual: 4,
	Envelope: 5,
	Disc: 6,
	Photo: 7,
	Hagaki: 8,
	MainRoll: 9,
	AlternateRoll: 10,
	Top: 11,
	Middle: 12,
	Bottom: 13,
	Side: 14,
	Left: 15,
	Right: 16,
	Center: 17,
	Rear: 18,
	ByPassTray: 19,
	Tray1: 20,
	Tray2: 21,
	Tray3: 22,
	Tray4: 23,
	Tray5: 24,
	Tray6: 25,
	Tray7: 26,
	Tray8: 27,
	Tray9: 28,
	Tray10: 29,
	Tray11: 30,
	Tray12: 31,
	Tray13: 32,
	Tray14: 33,
	Tray15: 34,
	Tray16: 35,
	Tray17: 36,
	Tray18: 37,
	Tray19: 38,
	Tray20: 39,
	Roll1: 40,
	Roll2: 41,
	Roll3: 42,
	Roll4: 43,
	Roll5: 44,
	Roll6: 45,
	Roll7: 46,
	Roll8: 47,
	Roll9: 48,
	Roll10: 49,
	default: 0,
};

const PrintQuality = {
	Default: 0,
	Draft: 3,
	Normal: 4,
	High: 5,
	default: 0,
};

const Sides = {
    oneSided: "one-sided",
    twoSidedLongEdge: "two-sided-long-edge",
    twoSidedShortEdge: "two-sided-short-edge",
};

class MediaSource {
    static alternate = "alternate";
    static alternateRoll = "alternate-roll";
    static auto = "auto";
    static bottom = "bottom";
    static byPassTray = "by-pass-tray";
    static center = "center";
    static disc = "disc";
    static envelope = "envelope";
    static hagaki = "hagaki";
    static largeCapacity = "large-capacity";
    static left = "left";
    static main = "main";
    static mainRoll = "main-roll";
    static manual = "manual";
    static middle = "middle";
    static photo = "photo";
    static rear = "rear";
    static right = "right";
    static roll1 = "roll-1";
    static roll10 = "roll-10";
    static roll2 = "roll-2";
    static roll3 = "roll-3";
    static roll4 = "roll-4";
    static roll5 = "roll-5";
    static roll6 = "roll-6";
    static roll7 = "roll-7";
    static roll8 = "roll-8";
    static roll9 = "roll-9";
    static side = "side";
    static top = "top";
    static tray1 = "tray-1";
    static tray10 = "tray-10";
    static tray11 = "tray-11";
    static tray12 = "tray-12";
    static tray13 = "tray-13";
    static tray14 = "tray-14";
    static tray15 = "tray-15";
    static tray16 = "tray-16";
    static tray17 = "tray-17";
    static tray18 = "tray-18";
    static tray19 = "tray-19";
    static tray2 = "tray-2";
    static tray20 = "tray-20";
    static tray3 = "tray-3";
    static tray4 = "tray-4";
    static tray5 = "tray-5";
    static tray6 = "tray-6";
    static tray7 = "tray-7";
    static tray8 = "tray-8";
    static tray9 = "tray-9";
    static virtual = "virtual";

	static toPwgMediaPosition(source) {
		switch (source) {
			case MediaSource.alternate:
				return MediaPosition.Alternate;
            case MediaSource.alternateRoll:
				return MediaPosition.AlternateRoll
            case MediaSource.auto:
				return MediaPosition.Auto
            case MediaSource.bottom:
				return MediaPosition.Bottom
            case MediaSource.byPassTray:
				return MediaPosition.ByPassTray
            case MediaSource.center:
				return MediaPosition.Center
            case MediaSource.disc:
				return MediaPosition.Disc
            case MediaSource.envelope:
				return MediaPosition.Envelope
            case MediaSource.hagaki:
				return MediaPosition.Hagaki
            case MediaSource.largeCapacity:
				return MediaPosition.LargeCapacity
            case MediaSource.left:
				return MediaPosition.Left
            case MediaSource.main:
				return MediaPosition.Main
            case MediaSource.mainRoll:
				return MediaPosition.MainRoll
            case MediaSource.manual:
				return MediaPosition.Manual
            case MediaSource.middle:
				return MediaPosition.Middle
            case MediaSource.photo:
				return MediaPosition.Photo
            case MediaSource.rear:
				return MediaPosition.Rear
            case MediaSource.right:
				return MediaPosition.Right
            case MediaSource.roll1:
				return MediaPosition.Roll1
            case MediaSource.roll10:
				return MediaPosition.Roll10
            case MediaSource.roll2:
				return MediaPosition.Roll2
            case MediaSource.roll3:
				return MediaPosition.Roll3
            case MediaSource.roll4:
				return MediaPosition.Roll4
            case MediaSource.roll5:
				return MediaPosition.Roll5
            case MediaSource.roll6:
				return MediaPosition.Roll6
            case MediaSource.roll7:
				return MediaPosition.Roll7
            case MediaSource.roll8:
				return MediaPosition.Roll8
            case MediaSource.roll9:
				return MediaPosition.Roll9
            case MediaSource.side:
				return MediaPosition.Side
            case MediaSource.top:
				return MediaPosition.Top
            case MediaSource.tray1:
				return MediaPosition.Tray1
            case MediaSource.tray10:
				return MediaPosition.Tray10
            case MediaSource.tray11:
				return MediaPosition.Tray11
            case MediaSource.tray12:
				return MediaPosition.Tray12
            case MediaSource.tray13:
				return MediaPosition.Tray13
            case MediaSource.tray14:
				return MediaPosition.Tray14
            case MediaSource.tray15:
				return MediaPosition.Tray15
            case MediaSource.tray16:
				return MediaPosition.Tray16
            case MediaSource.tray17:
				return MediaPosition.Tray17
            case MediaSource.tray18:
				return MediaPosition.Tray18
            case MediaSource.tray19:
				return MediaPosition.Tray19
            case MediaSource.tray2:
				return MediaPosition.Tray2
            case MediaSource.tray20:
				return MediaPosition.Tray20
            case MediaSource.tray3:
				return MediaPosition.Tray3
            case MediaSource.tray4:
				return MediaPosition.Tray4
            case MediaSource.tray5:
				return MediaPosition.Tray5
            case MediaSource.tray6:
				return MediaPosition.Tray6
            case MediaSource.tray7:
				return MediaPosition.Tray7
            case MediaSource.tray8:
				return MediaPosition.Tray8
            case MediaSource.tray9:
				return MediaPosition.Tray9
		}
		throw new Error(`MediaSource: "${source}" is not a recognized media source type`);
	}
}

/**
 * Values applicable for "pwg-raster-document-sheet-back" keywords.
 *
 * @see <a href="https://ftp.pwg.org/pub/pwg/candidates/cs-ippraster10-20120420-5102.4.pdf">PWG5102.4</a>
 */
class PwgRasterDocumentSheetBack {
    static flipped = "flipped";
    static manualTumble = "manual-tumble";
    static normal = "normal";
    static rotated = "rotated";
}

class Enum {
	constructor(obj) {
		for (let k of Object.getOwnPropertyNames(obj)) {
			this[k] = obj[k];
		}
	}
	from(value) {
		for (let k of Object.getOwnPropertyNames(this)) {
			if (this[k] === value) {
				return value;
			}
			return this.default;
		}
	}
}

module.exports = {
	When: new Enum(When),
	Edge: new Enum(Edge),
	ColorOrder: new Enum(ColorOrder),
	Orientation: new Enum(Orientation),
	ColorSpace: new Enum(ColorSpace),
	MediaPosition: new Enum(MediaPosition),
	PrintQuality: new Enum(PrintQuality),
	Sides,
	MediaSource,
	PwgRasterDocumentSheetBack,
};
