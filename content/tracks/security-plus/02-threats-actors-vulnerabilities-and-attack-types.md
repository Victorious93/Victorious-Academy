---
{
  "id": 2,
  "title": "Threats, actors, vulnerabilities and attack types",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is credential stuffing?",
      "options": [
        "Guessing every possible password",
        "Installing malware",
        "Trying leaked username and password pairs on other services"
      ],
      "answer": 2,
      "explanation": "It exploits password reuse across sites."
    },
    {
      "question": "What is a zero-day vulnerability?",
      "options": [
        "One exploited before a fix exists",
        "A bug fixed on day zero",
        "A harmless warning"
      ],
      "answer": 0,
      "explanation": "No patch is available when attackers begin to use it."
    },
    {
      "question": "What does CVSS provide?",
      "options": [
        "A list of passwords",
        "A severity score for vulnerabilities",
        "A VPN"
      ],
      "answer": 1,
      "explanation": "CVSS standardises how severity is expressed."
    },
    {
      "question": "Which actor type misuses legitimate access?",
      "options": [
        "A hacktivist",
        "A nation-state outsider only",
        "An insider"
      ],
      "answer": 2,
      "explanation": "Insiders already have access, deliberately or accidentally misused."
    },
    {
      "question": "What is SQL injection?",
      "options": [
        "Inserting database commands through input that is not handled safely",
        "A network cable fault",
        "A password policy"
      ],
      "answer": 0,
      "explanation": "Unsafe handling of input lets attackers alter queries."
    },
    {
      "question": "Which control best counters phishing for payments?",
      "options": [
        "Faster internet",
        "Out-of-band verification and approval process",
        "Larger monitors"
      ],
      "answer": 1,
      "explanation": "A second-channel check defeats impersonation."
    }
  ]
}
---

## In plain words

Think of a threat as a burglar, a vulnerability as an unlocked window and risk as how likely and how costly the burglary would be. Most break-ins use the unlocked window, not a clever tool.

## Learn

A **threat** is something that can cause harm; a **vulnerability** is a weakness it could exploit; **risk** is the likelihood and impact of the combination. **Threat actors** differ by motivation and resources: **nation-state** groups (strategic goals, high resources), **organised crime** (money), **hacktivists** (ideology), **insiders** (misuse of legitimate access, malicious or careless), **unskilled attackers** using ready-made tools, and **shadow IT** (unapproved systems) as a source of exposure.

Know the families of attack. **Malware:** ransomware, trojans, worms, spyware, rootkits, logic bombs. **Social engineering:** phishing, spear phishing, vishing, smishing, pretexting, business email compromise, tailgating. **Network attacks:** DoS and DDoS, on-path interception, DNS poisoning, ARP poisoning, rogue access points. **Application attacks:** injection (SQL and command), cross-site scripting (XSS), cross-site request forgery, buffer overflows, insecure deserialisation, broken access control. **Credential attacks:** brute force, password spraying (one common password across many accounts), credential stuffing (leaked pairs reused elsewhere), pass-the-hash. **Supply-chain attacks** compromise a vendor or dependency so the victim installs the problem themselves.

Vulnerabilities come from **software bugs**, **misconfiguration**, **default credentials**, **missing patches**, **weak cryptography** and **human factors**. Public catalogues help: **CVE** assigns identifiers to specific vulnerabilities, **CVSS** rates severity, and exploit databases show known exploitation. A **zero-day** is a vulnerability exploited before a fix exists.

## Worked example

A user receives an email that appears to come from the CEO asking for urgent gift cards. Identify: social engineering (business email compromise, a form of spear phishing). Controls: user training, mail filtering, verification procedure by a second channel, and an approval rule for payments. Notice that the strongest fix is process, not just technology.

## Going further: from attack name to control

Exam and real-world answers both come from connecting each attack to the property it harms and the control that breaks the chain. **SQL injection** harms confidentiality and integrity; the controls are parameterised queries, input validation and least-privilege database accounts. **Cross-site scripting** runs an attacker's script in a victim's browser; output encoding, a content security policy and framework protections help. **Ransomware** hits availability and often confidentiality; offline backups, patching, least privilege and email filtering reduce it. **Password spraying** avoids lockouts by trying one common password across many accounts; MFA, banned-password lists and detection of low-and-slow failures counter it. **Denial of service** is answered by capacity, rate limiting, upstream scrubbing and redundancy.

Note the pattern: most attacks need a prior weakness (unpatched software, weak credentials, an over-trusting person). That is why vulnerability management, identity hygiene and awareness work are the highest-return investments, far above exotic tooling.

## Practice

1. Match each attack in the lesson to the CIA property it harms.
2. Explain password spraying versus brute force.
3. Describe one real example of a supply-chain risk and one control.

## Common mistake

Chasing exotic attacks while ignoring the common ones. Unpatched systems, weak passwords and phishing cause most real breaches.
