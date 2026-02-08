
const { getType } = require('./util');

class BytesOutputStream {
    data;
    constructor(bytes) {
        this.data = [];
        if (bytes) {
            this.data.push(bytes);
        }
    };
    _write(buffer) {
        this.data.push(buffer.subarray(0, buffer.length));
    }
    write(bytes, pos, length) {
        if (getType(bytes) === 'number') {
            return this._write(Buffer.from([bytes]));
        }
        if (bytes instanceof Buffer) {
            pos = pos || 0;
            if (getType(length) !== 'number') {
                length = bytes.length - pos;
            }
            const buf = Buffer.alloc(length);
            bytes.copy(buf, 0, pos, pos + length);
            return this._write(buf);
        }
    };
    size() {
        return this.toBytes().length;
    }
    toBytes() {
        return Buffer.concat(this.data);
    }
}

const empty = Buffer.from('');
class BytesInputStream {
    data;
    pos;
    constructor(bytes) {
        this.data = bytes || empty;
        this.pos = 0;
    };
    skip(len) {
        this.pos += len;
    }
    read(buffer, offset, len) {
        if (this.pos >= this.data.length) return -1;
        if (getType(buffer) === 'undefined') {
            const byte = this.data[this.pos];
            this.pos ++;
            return byte;
        }
        const bufferLength = buffer.length;
        if (!bufferLength) {
            return 0;
        }
        offset = offset || 0;
        let bufferLen = buffer.length-offset;
        let length = this.data.length - this.pos;
        if (bufferLen < length) {
            length = bufferLen;
        }
        if (getType(len) === 'number') {
            if (len < length) {
                length = len;
            }
        }
        this.data.copy(buffer, offset, this.pos, this.pos+length);
        this.pos += length;
        return length;
    };
}



/** For every byte read from [source], also write to a [duplicate] [OutputStream]. */
class TeeInputStream {
    source;
    duplicate;
    
    constructor(source, duplicate) {
        this.source = source;
        this.duplicate = duplicate;
    }

    skip(len) {
        this.source.skip(len);
    }
    read(...args) {
        const r = this.source.read(...args);
        if (r === -1) {
            return r;
        }
        let [buffer, offset, len] = args;
        if (getType(buffer) === 'undefined') {
            this.duplicate.write(r);
            return r;
        }
        if (r < 1) {
            return r;
        }
        offset = offset || 0;
        const data = Buffer.alloc(r);
        buffer.copy(data, 0, offset, offset + r);
        this.duplicate.write(data);
        return r;
    };

/*
    override fun read() =
        source.read().also { duplicate.write(it) }

    override fun available() = source.available()

    override fun close() {
        source.close()
    }

    override fun mark(readlimit: Int) {
        source.mark(readlimit)
    }

    override fun markSupported() = source.markSupported()

    override fun read(bytes: ByteArray, offset: Int, length: Int) =
        source.read(bytes, offset, length).also {
            duplicate.write(bytes, offset, length)
        }

    override fun read(bytes: ByteArray) =
        source.read(bytes).also { duplicate.write(bytes) }

    override fun reset() {
        source.reset()
    }

    override fun skip(length: Long) = source.skip(length)
    */
}

const nullOutputStream = new BytesOutputStream();
nullOutputStream.write = () => {};


exports.BytesOutputStream = BytesOutputStream;
exports.BytesInputStream = BytesInputStream;
exports.TeeInputStream = TeeInputStream;
exports.nullOutputStream = nullOutputStream;

