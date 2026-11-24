---
{
  "id": 59,
  "title": "RF measurement link budgets and conducted tests",
  "level": 10,
  "visual": "16-rf-protection",
  "references": [
    "S107",
    "S108",
    "S114"
  ],
  "quiz": [
    {
      "question": "Source +10 dBm, attenuation 40 dB, cable loss 1 dB: estimated receiver input?",
      "options": [
        "-31 dBm",
        "+51 dBm",
        "-5 dBm"
      ],
      "answer": 0,
      "explanation": "Subtract attenuation and cable loss from source power."
    },
    {
      "question": "Is an absolute maximum input a target operating level?",
      "options": [
        "Yes",
        "Only for short tests",
        "No"
      ],
      "answer": 2,
      "explanation": "Use suitable margin and account for uncertainty and overload."
    },
    {
      "question": "What must an attenuator be rated for?",
      "options": [
        "Only connector color",
        "Frequency and source power as well as attenuation",
        "Only receiver hostname"
      ],
      "answer": 1,
      "explanation": "A numerically sufficient dB value is not the complete compatibility check."
    }
  ]
}
---

## Learn

Plan a measurement with known limits. Separate a receive experiment from a transmit experiment. Account for uncertainty, shielding and component power ratings.

## Make the setup defensible before energizing it

An RF experiment needs a purpose, a signal path and component limits. Identify frequency, expected source power, maximum peaks, attenuation, cable loss, impedance and receiver input limit. A conducted test uses a cable path with appropriate attenuation instead of intentionally radiating from an antenna. Shielding and leakage still matter.

Do not use the receiver's absolute maximum as the desired signal level. Keep substantial margin for uncertainty and avoid overload. An attenuator must handle the source power at its input, and connectors and adapters must match the frequency and impedance. A low-cost uncharacterized adapter can invalidate assumptions even if it physically fits.

For HackRF One, the documented -5 dBm maximum input is one hardware-specific constraint. A different receiver can have a different limit. A transmitter's output varies with frequency, settings and hardware. Measure or obtain documented bounds rather than assuming a constant value. The course does not require transmitting to complete the radio track.

## Worked link budget

Suppose a characterized source can reach +10 dBm, the selected attenuator provides at least 40 dB across the test band and measured cable loss is 1 dB. Estimated receiver input is no more than -31 dBm under those assumptions. Add source and attenuation uncertainties before deciding the available margin. This calculation does not certify that an arbitrary hardware chain is safe.

## Practice

Complete a proposed conducted-test worksheet on paper. Include all component part numbers, frequency ratings, power ratings and uncertainty. If you lack a suitable attenuator, known source or documented input limit, keep the exercise synthetic or receive-only. Any later radiating experiment needs compliance with the rules applicable to its location and service, verified from the relevant regulator.

## Common mistake

An unused output or an RF input is not a general-purpose GPIO. Never connect digital voltage, PoE or a direct high-power transmitter to an RF port.

## Evidence to keep

A component-by-component signal path and a margin calculation. Reading: S107, S108, S114.
