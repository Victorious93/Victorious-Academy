---
{
  "id": 55,
  "title": "Radio frequency amplitude and antennas",
  "level": 10,
  "visual": null,
  "references": [
    "S107",
    "S108"
  ],
  "quiz": [
    {
      "question": "What does 0 dBm represent?",
      "options": [
        "Zero power",
        "1 milliwatt",
        "1 watt"
      ],
      "answer": 1,
      "explanation": "dBm is power referenced to one milliwatt."
    },
    {
      "question": "What is approximately the wavelength at 2400 MHz in free space?",
      "options": [
        "125 meters",
        "2.4 meters",
        "0.125 meters"
      ],
      "answer": 2,
      "explanation": "The approximation 300 divided by MHz gives meters."
    },
    {
      "question": "Why can more receiver gain worsen a result?",
      "options": [
        "It always removes interference",
        "Overload and distortion",
        "It changes Ethernet routing"
      ],
      "answer": 1,
      "explanation": "Strong signals can saturate or create artifacts in the receive chain."
    }
  ]
}
---

## Learn

Relate frequency and wavelength. Distinguish dB, dBm and antenna gain. Recognize that an RF connector is not an Ethernet connector.

## A network can ride a radio signal

Radio systems carry information by varying a signal. Frequency describes cycles per second, while wavelength depends on propagation speed divided by frequency. In free space, 300 divided by frequency in MHz gives an approximate wavelength in meters. At 100 MHz that is about 3 meters; at 2,400 MHz it is about 0.125 meters.

Decibels express ratios on a logarithmic scale. For power, 10 dB is a factor of ten, 3 dB is approximately a factor of two and -3 dB approximately halves power. dBm expresses power relative to one milliwatt: 0 dBm is 1 mW, 10 dBm is 10 mW and 20 dBm is 100 mW. These are different from a relative dB measurement.

Antenna gain describes directional behavior relative to a reference. It does not create energy. Antenna pattern, polarization, placement, cable loss and impedance affect the link. A connector that fits is not enough: check SMA versus RP-SMA, supported frequency, cable rating and impedance. A mismatch can reduce performance or create risk in a transmitting system.

An RF receiver has input limits. More amplification is not always better; a strong signal can saturate the front end or create intermodulation. Filters and attenuation can improve a measurement by preventing overload. Begin with low gain and increase only when the observation supports it.

## Worked example

A measured source is +10 dBm, an attenuator is 40 dB and cable loss is 1 dB. The estimated receiver input is -31 dBm. This arithmetic supports a link budget, but measurement uncertainty, source peaks, attenuator power handling and device limits must still be checked. Never connect a transmitter directly to a sensitive receiver input because the connectors match.

## Practice

Convert 1 mW, 10 mW and 100 mW to dBm. Calculate the approximate wavelength at 915 MHz: about 0.328 meters. Inventory your antenna connectors and frequency ranges without transmitting. Use the app's link-budget worksheet as an arithmetic aid, not as proof that an electrical setup is safe.

## Common mistake

An uncalibrated spectrum plot can show relative levels but should not automatically be labeled as accurate absolute dBm at the antenna port.

## Evidence to keep

A unit-conversion sheet and a proposed receiver path with component limits. Reading: S107, S108.
