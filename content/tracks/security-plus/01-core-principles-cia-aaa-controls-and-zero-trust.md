---
{
  "id": 1,
  "title": "Core principles: CIA, AAA, controls and zero trust",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Ransomware that encrypts files primarily attacks which property?",
      "options": [
        "Availability",
        "Non-repudiation",
        "Anonymity"
      ],
      "answer": 0,
      "explanation": "Encryption by the attacker makes data unavailable (and stolen data also harms confidentiality)."
    },
    {
      "question": "What does authorisation determine?",
      "options": [
        "Who the user is",
        "What an authenticated user is allowed to do",
        "How long the log lasts"
      ],
      "answer": 1,
      "explanation": "Authentication proves identity; authorisation grants permissions."
    },
    {
      "question": "What is the principle of least privilege?",
      "options": [
        "Give everyone admin access",
        "Remove all passwords",
        "Give only the access needed for the task"
      ],
      "answer": 2,
      "explanation": "It limits the damage of mistakes and compromise."
    },
    {
      "question": "A lock on a server room is what type and function of control?",
      "options": [
        "Physical, preventive",
        "Technical, detective",
        "Managerial, corrective"
      ],
      "answer": 0,
      "explanation": "It physically prevents unauthorised entry."
    },
    {
      "question": "What does zero trust assume?",
      "options": [
        "Internal networks are always safe",
        "No implicit trust based on network location",
        "Firewalls are unnecessary"
      ],
      "answer": 1,
      "explanation": "Every request is verified regardless of where it originates."
    },
    {
      "question": "What does a standard define compared with a policy?",
      "options": [
        "Optional advice only",
        "A step-by-step diagram",
        "Mandatory specific requirements that implement the policy"
      ],
      "answer": 2,
      "explanation": "Policies state intent; standards set specific mandatory requirements."
    },
    {
      "question": "Which framework defines a certifiable information security management system?",
      "options": [
        "ISO/IEC 27001",
        "RFC 1918",
        "IEEE 802.1X"
      ],
      "answer": 0,
      "explanation": "ISO 27001 can be audited and certified."
    }
  ]
}
---

## In plain words

Confidentiality is a sealed envelope, integrity is a tamper-evident seal and availability is the post office being open. Every security decision protects at least one of the three.

## Learn

Security work starts with three goals, the **CIA triad**. **Confidentiality** means only authorised parties can read information. **Integrity** means information is not altered without authorisation, and that you can tell when it has been. **Availability** means authorised users can reach systems when they need them. Every attack and every control can be described by which of the three it affects. Ransomware hits availability (and confidentiality if data is stolen); tampering hits integrity; eavesdropping hits confidentiality.

**AAA** describes access: **authentication** (who are you?), **authorisation** (what may you do?) and **accounting** (what did you do?, which means logs). Non-repudiation means a person cannot credibly deny an action, typically provided by digital signatures and audit logs.

Controls are classified by **type** (technical, managerial, operational, physical) and **function** (preventive, detective, corrective, deterrent, compensating, directive). A lock is physical and preventive; a log review is operational and detective; a backup restore is corrective.

Three design ideas appear everywhere. **Least privilege:** give only the access required. **Defence in depth:** use layered controls so that one failure is not total failure. **Zero trust:** do not trust a request just because it comes from inside the network; verify identity, device health and authorisation continuously and for each resource. See [threat models, identity and segmentation](#lesson/38) for practical application.

## Worked example

A laptop with company data is stolen. Which control addresses which goal? Full-disk encryption protects confidentiality. Backups protect availability. Remote wipe is corrective. A tamper-evident log of who accessed what supports accounting and non-repudiation. Naming each control's role shows you understand why it exists.

## Going further: controls in real life

Practise classifying everyday controls both ways. A **badge reader** is physical and preventive. **CCTV** is physical and detective (and a deterrent). **A written acceptable-use policy** is managerial and directive. **Security awareness training** is operational and preventive. **A firewall rule** is technical and preventive; **its log** is technical and detective. **Restoring from backup** is corrective. A **compensating control** replaces one you cannot implement: if a legacy system cannot support MFA, you might isolate it on a separate network and require access through a monitored jump host.

Two ideas link to risk. **Defence in depth** means one control failing should not equal compromise, so you stack different kinds (a lock, a camera and a guard, or a firewall, host protection and monitoring). **Fail secure** versus **fail open** asks what happens when a control breaks: an electronic door lock that unlocks on power loss protects people and exposes the room, while one that stays locked protects the room and may trap people. Safety usually wins, which is why fire exits fail open and the design must add another control to compensate.

## Going deeper: frameworks, policies and compliance

Organisations rarely invent security programmes from scratch; they adopt **frameworks**. The **NIST Cybersecurity Framework** organises work into functions (identify, protect, detect, respond, recover, and in the newer version govern). **ISO/IEC 27001** defines an information security management system that can be audited and certified. The **CIS Controls** give a prioritised list of practical safeguards. Regulations create legal duties: the **GDPR** protects personal data of people in the EU, **HIPAA** covers US health information, and **PCI DSS** is an industry standard for card data.

Documents form a hierarchy. A **policy** states what the organisation requires and why (high level, approved by leadership). **Standards** set mandatory specifics (for example, a minimum password length). **Procedures** give step-by-step instructions, and **guidelines** are recommended practice. A **gap analysis** compares current controls with a framework to show what is missing, and an **audit** checks evidence that controls really operate. When you read a scenario about compliance, ask which framework or law applies, who is accountable, and what evidence would prove the control works.

## Practice

1. Classify five controls by type and function.
2. For three incidents you have read about, state which CIA property was hit.
3. Explain the difference between authentication and authorisation with an example.

## Common mistake

Treating security as only confidentiality. Many real harms are outages or silent alteration of data.
