package framework.victorious.networking

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.ByteArrayInputStream

class LimitedInputStreamTest {
    private val data = ByteArray(100) { it.toByte() }

    @Test fun `never reads past the limit`() {
        val out = LimitedInputStream(ByteArrayInputStream(data), 10).readBytes()
        assertArrayEquals(data.copyOfRange(0, 10), out)
    }

    @Test fun `single byte reads honour the limit`() {
        val stream = LimitedInputStream(ByteArrayInputStream(data), 2)
        assertEquals(0, stream.read()); assertEquals(1, stream.read()); assertEquals(-1, stream.read())
    }

    @Test fun `skip is clamped and counted against the limit`() {
        val stream = LimitedInputStream(ByteArrayInputStream(data), 10)
        assertEquals(10, stream.skip(50))
        assertEquals(-1, stream.read())
    }

    @Test fun `zero limit yields end of stream`() {
        assertEquals(-1, LimitedInputStream(ByteArrayInputStream(data), 0).read())
    }

    @Test fun `limit larger than the source returns the whole source`() {
        assertEquals(100, LimitedInputStream(ByteArrayInputStream(data), 500).readBytes().size)
    }
}
