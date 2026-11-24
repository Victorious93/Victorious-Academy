package framework.victorious.networking

import java.io.FilterInputStream
import java.io.InputStream

/** Serves at most [limit] bytes of [source], so a 206 response never overruns its Content-Length. */
class LimitedInputStream(source: InputStream, private var limit: Long) : FilterInputStream(source) {
    override fun read(): Int {
        if (limit <= 0) return -1
        val b = super.read()
        if (b >= 0) limit--
        return b
    }

    override fun read(buffer: ByteArray, offset: Int, length: Int): Int {
        if (limit <= 0) return -1
        val n = super.read(buffer, offset, minOf(length.toLong(), limit).toInt())
        if (n > 0) limit -= n
        return n
    }

    override fun skip(n: Long): Long {
        val skipped = super.skip(minOf(n, limit))
        limit -= skipped
        return skipped
    }

    override fun available(): Int = minOf(super.available().toLong(), limit).toInt()
    override fun markSupported(): Boolean = false
}
