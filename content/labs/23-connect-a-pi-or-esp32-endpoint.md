---
{
  "id": 23,
  "title": "Connect a Pi or ESP32 endpoint",
  "optionalPhysical": true
}
---

Prerequisites: Lessons 49 to 54, the exact board documentation and compatible power.

Choose one branch. Pi: use a spare image, deploy the loopback teaching service using the kit README and verify it through authenticated SSH forwarding. ESP32: configure the local excluded `secrets.h`, select the actual board, compile and upload the supplied sketch, record its observed address and retrieve `/health` from the allowed test network.

In either branch, record normal operation, intentional disconnection, a clear failed check and recovery. Use the bounded collector with the actual private address when appropriate. Do not expose the unauthenticated practice health service to the internet.

Pass: a physically observed known-content response and recovery record. Software alternative: use the local fixture and mark the result simulated; electrical, firmware and radio checks remain pending. Cleanup: stop the practice service, remove temporary trust or credentials and restore any prior board deployment. Evidence: model, versions, power, source and observations.
