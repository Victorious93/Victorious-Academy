---
{
  "id": 63,
  "title": "Pineapple Mark VII Enterprise and Pager",
  "level": 11,
  "visual": null,
  "references": [
    "S121",
    "S122",
    "S123"
  ],
  "quiz": [
    {
      "question": "What should precede using a downloaded Pineapple payload?",
      "options": [
        "Trusting the title alone",
        "Enabling every feature",
        "Source and compatibility review"
      ],
      "answer": 2,
      "explanation": "Scripts are part of a software supply chain with model-specific effects."
    },
    {
      "question": "Must management and assessment traffic be understood separately?",
      "options": [
        "Yes",
        "No",
        "Only when the battery is low"
      ],
      "answer": 0,
      "explanation": "Different interfaces and routes can cross different trust boundaries."
    },
    {
      "question": "Does an old menu path necessarily exist on Pager?",
      "options": [
        "Yes",
        "Only with the same SSID",
        "No"
      ],
      "answer": 2,
      "explanation": "Generation-specific UI and firmware behavior require matching documentation."
    }
  ]
}
---

## Learn

Compare generations by documented capabilities. Separate management and assessment traffic. Use a repeatable observation and cleanup workflow.

## Similar family different execution environments

Mark VII, Enterprise and Pager appear in the reviewed official catalog. Their interfaces, radios, form factors and software workflows differ. A current product name is not a guarantee that an old module or script runs unchanged. Consult the model's own documentation and record the installed firmware before applying instructions.

First establish a reliable management connection and change initial credentials through the supported workflow. Inspect network interfaces and routes. Determine which interface carries management, which connects upstream if any and which is used for the bounded wireless exercise. A route created for upstream access can also change what the appliance can reach.

Use a dedicated practice AP and explicitly limited test scope. Collect its advertised configuration and compare it with the network plan. Avoid treating nearby devices as practice targets merely because they are visible. A passive observation can still collect identifying metadata, so keep only the evidence required for your own lab.

Payload and module systems are software supply chains. Read scripts, review network modes and destinations, and inspect where output is stored. Community availability is not a validation of quality or compatibility. Store a reviewed copy and its version or hash with the lab rather than relying on a moving download link.

## Worked comparison

Your learning goal is to confirm that the test AP advertises the expected channel and security configuration. TETRA, Mark VII and Pager can require different navigation and radio setup to reach that goal. The acceptance evidence is the same kind of observation, but the device-specific steps must come from the matching manual.

## Practice

Build a comparison table for one legacy and one current Pineapple model using official sources. Include power, management interfaces, supported bands, firmware path and recovery reference. Do not fill an unknown cell with an assumption. Run the observation exercise only on the model actually present.

## Common mistake

An available payload button is not a reason to enable an active wireless operation. Define the experiment first and review its exact behavior.

## Evidence to keep

A generation comparison and a reproducible, limited observation workflow. Reading: S121, S122, S123.
