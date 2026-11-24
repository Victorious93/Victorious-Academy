---
{
  "id": 21,
  "title": "Inspect a local web request with Kali tools",
  "optionalPhysical": false
}
---

Prerequisites: Lessons 43 to 46, local HTTP fixture, optional Burp Community.

Run `python3 labs/local_service.py` on the same machine as the practice browser. Request `/health` with curl and observe its status and known marker. Request `/missing` and compare the explicit 404. In a dedicated Burp browser, observe the two requests and resend the health request unchanged in Repeater.

If using Nmap against this local server, specify loopback and ports 8765 and 8766. Record that this is a host-local observation rather than proof of remote reachability. No credentialed or unrelated browsing belongs in the proxy profile.

Pass: identify method, path, status and content, and explain the proxy's position. Cleanup: stop the fixture and restore the dedicated practice proxy/profile state. Evidence: sanitized request-response pairs and exact commands.
