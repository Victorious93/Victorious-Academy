package framework.victorious.networking

import framework.victorious.networking.AssetPolicy.RangeResult
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AssetPolicyTest {
    @Test fun `ES modules are served as JavaScript`() {
        assertEquals("text/javascript", AssetPolicy.mimeFor("course/core.mjs"))
        assertEquals("text/javascript", AssetPolicy.mimeFor("course/app.js"))
        assertEquals("video/mp4", AssetPolicy.mimeFor("course/videos/a.MP4"))
        assertEquals("application/octet-stream", AssetPolicy.mimeFor("course/noextension"))
        assertTrue(AssetPolicy.isText("application/json"))
        assertFalse(AssetPolicy.isText("video/mp4"))
    }

    @Test fun `request paths map only into the course tree`() {
        assertEquals("course/app.js", AssetPolicy.assetPathFor("/assets/course/app.js"))
        assertEquals("course/videos/01.mp4", AssetPolicy.assetPathFor("/assets/course/videos/01.mp4"))
        assertNull(AssetPolicy.assetPathFor("/other/course/app.js"))
        assertNull(AssetPolicy.assetPathFor("/assets/"))
        assertNull(AssetPolicy.assetPathFor("/assets/course/"))
        assertNull(AssetPolicy.assetPathFor("/assets/secret.txt"))
        assertNull(AssetPolicy.assetPathFor("/assets/coursework/app.js"))
    }

    @Test fun `traversal and odd characters are rejected`() {
        for (bad in listOf("course/../x", "course/./x", "course//x", "../course/x", "course/..", "/course/x", "course\\x", "course/x\u0000", "course/x\n")) {
            assertNull("should reject '$bad'", AssetPolicy.safeAssetPath(bad))
        }
        assertNull(AssetPolicy.safeAssetPath("course/" + "a".repeat(300)))
    }

    @Test fun `only course downloads infographics and videos can be saved`() {
        assertTrue(AssetPolicy.isDownloadable("course/downloads/Victorious-Networking-Course.pdf"))
        assertTrue(AssetPolicy.isDownloadable("course/infographics/01-learning-path.svg"))
        assertFalse(AssetPolicy.isDownloadable("course/app.js"))
        assertFalse(AssetPolicy.isDownloadable("course/course.json"))
        assertFalse(AssetPolicy.isDownloadable("course/downloads/../app.js"))
        assertFalse(AssetPolicy.isDownloadable("downloads/x.pdf"))
    }

    @Test fun `external links must be plain http or https`() {
        assertTrue(AssetPolicy.isSafeExternalUrl("https://www.rfc-editor.org/rfc/rfc9293.html"))
        assertTrue(AssetPolicy.isSafeExternalUrl("http://example.com/a?b=c#d"))
        for (bad in listOf("javascript:alert(1)", "intent://x#Intent;end", "file:///etc/passwd", "content://x/y", "tel:123", "mailto:a@b.c",
            "https://", "https:///nohost", "https://a.com/with space", "", "https://a.com/" + "x".repeat(2100), "not a url")) {
            assertFalse("should reject '$bad'", AssetPolicy.isSafeExternalUrl(bad))
        }
    }

    @Test fun `range parsing follows RFC 9110 for single ranges`() {
        val len = 1000L
        assertEquals(RangeResult.Full, AssetPolicy.parseRange(null, len))
        assertEquals(RangeResult.Partial(0, 99), AssetPolicy.parseRange("bytes=0-99", len))
        assertEquals(RangeResult.Partial(500, 999), AssetPolicy.parseRange("bytes=500-", len))
        assertEquals(RangeResult.Partial(900, 999), AssetPolicy.parseRange("bytes=-100", len))
        assertEquals(RangeResult.Partial(0, 999), AssetPolicy.parseRange("bytes=-5000", len))
        assertEquals(RangeResult.Partial(990, 999), AssetPolicy.parseRange("bytes=990-5000", len))
        assertEquals(RangeResult.Partial(0, 0), AssetPolicy.parseRange("BYTES=0-0", len))
        assertEquals(100L, (AssetPolicy.parseRange("bytes=0-99", len) as RangeResult.Partial).length)
    }

    @Test fun `unsatisfiable malformed and multi ranges`() {
        val len = 1000L
        assertEquals(RangeResult.Unsatisfiable, AssetPolicy.parseRange("bytes=1000-", len))
        assertEquals(RangeResult.Unsatisfiable, AssetPolicy.parseRange("bytes=5000-6000", len))
        assertEquals(RangeResult.Unsatisfiable, AssetPolicy.parseRange("bytes=-0", len))
        assertEquals(RangeResult.Full, AssetPolicy.parseRange("bytes=0-1,5-9", len))
        assertEquals(RangeResult.Full, AssetPolicy.parseRange("bytes=9-3", len))
        assertEquals(RangeResult.Full, AssetPolicy.parseRange("items=0-9", len))
        assertEquals(RangeResult.Full, AssetPolicy.parseRange("bytes=abc-def", len))
        assertEquals(RangeResult.Full, AssetPolicy.parseRange("bytes=0-9", 0))
    }

    @Test fun `backup file name`() {
        assertEquals("Victorious-Networking-Progress-20261124.json", AssetPolicy.backupFileName("20261124"))
        assertEquals("a.pdf", AssetPolicy.fileName("course/downloads/a.pdf"))
    }
}
