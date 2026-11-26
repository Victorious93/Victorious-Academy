---
{
  "id": 4,
  "title": "Identity and access management",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which is a phishing-resistant authentication method?",
      "options": [
        "An SMS code",
        "A FIDO2/WebAuthn security key",
        "A security question"
      ],
      "answer": 1,
      "explanation": "FIDO2 binds authentication to the genuine site origin."
    },
    {
      "question": "What does RBAC base access on?",
      "options": [
        "The time of day only",
        "The device colour",
        "The user's role"
      ],
      "answer": 2,
      "explanation": "Role-based access control assigns permissions to roles."
    },
    {
      "question": "What is privilege creep?",
      "options": [
        "Accumulation of unnecessary access over time",
        "Slow logins",
        "A virus"
      ],
      "answer": 0,
      "explanation": "Staff keep old permissions when roles change without reviews."
    },
    {
      "question": "Which standard is used for delegated authorisation?",
      "options": [
        "DNSSEC",
        "OAuth 2.0",
        "WPA3"
      ],
      "answer": 1,
      "explanation": "OAuth lets apps access resources on a user's behalf with limited scopes."
    },
    {
      "question": "Is a password plus a security question MFA?",
      "options": [
        "Yes",
        "Only on mobile",
        "No, both are something you know"
      ],
      "answer": 2,
      "explanation": "MFA requires different factor categories."
    },
    {
      "question": "What does Kerberos depend on that often causes failures?",
      "options": [
        "Synchronised clocks",
        "Colour displays",
        "Wi-Fi"
      ],
      "answer": 0,
      "explanation": "Tickets are time-limited, so large clock skew breaks authentication."
    },
    {
      "question": "What is the crossover error rate?",
      "options": [
        "The speed of a login",
        "The point where false acceptance and false rejection are equal",
        "A type of attack"
      ],
      "answer": 1,
      "explanation": "It is used to compare biometric systems."
    }
  ]
}
---

## In plain words

Identity is the new front door. Strong login, the right access for the right job and prompt removal when someone leaves are the three habits that keep it safe.

## Learn

Most breaches involve stolen or misused credentials, so identity is the new perimeter. An identity programme covers the full lifecycle: **provisioning** accounts, **granting** the right access, **reviewing** it, and **deprovisioning** promptly when roles change or people leave.

**Authentication factors:** something you **know** (password, PIN), **have** (hardware key, phone, smart card), **are** (fingerprint, face). **Multifactor authentication (MFA)** combines at least two different factors; two passwords are not MFA. Not all MFA is equal: SMS codes can be intercepted or SIM-swapped, app-based one-time codes are better, and **phishing-resistant** methods such as FIDO2/WebAuthn security keys bind the login to the real site and defeat most phishing.

**Single sign-on (SSO)** lets a user authenticate once and access many services, reducing password sprawl. **Federation** extends trust across organisations using standards like **SAML**, **OAuth 2.0** (delegated authorisation) and **OpenID Connect** (authentication built on OAuth). Know the distinction: OAuth lets an app act on your behalf; OIDC tells the app who you are.

**Access models.** **RBAC** grants permissions by role; **ABAC** uses attributes (department, device state, time); **MAC** uses system-enforced labels; **DAC** lets owners set permissions. **Privileged access management** vaults admin credentials, grants them just in time and records sessions. **Directory services** such as **Active Directory** and **LDAP** store identities; **Kerberos** and **NTLM** are authentication protocols in Windows environments (prefer Kerberos).

Password guidance today favours **length and uniqueness** with a password manager and breach checking, rather than frequent forced changes.

## Worked example

An employee changes departments. Under a good process, access tied to the old role is removed automatically, new-role access is granted by role, and a periodic **access review** confirms nothing extra remains. Without this, "privilege creep" accumulates until someone has far more access than any job needs.

## Going deeper: how authentication really works

In Windows domains, **Kerberos** issues time-limited **tickets** so passwords never cross the network after the first login: you prove identity to a key distribution centre and receive a ticket-granting ticket, then request service tickets. It depends on **synchronised clocks**, a classic exam and real-world gotcha. **RADIUS** and **TACACS+** centralise authentication for network devices and Wi-Fi (TACACS+ separates authentication, authorisation and accounting and encrypts the whole payload).

Biometrics are measured by the **false acceptance rate** (an impostor admitted) and **false rejection rate** (a genuine user refused); the point where they are equal is the **crossover error rate**, a way to compare systems. Account types need policy: **service accounts** (no interactive login, long random secrets, tightly scoped), **shared accounts** (avoid; they destroy accountability), and **guest accounts** (disable). **Conditional access** adds context such as device health or location to the decision, and **just-in-time** access grants privilege only for the minutes it is needed.

SSO is convenient and concentrates risk: one compromised identity opens many doors, so protect the identity provider with the strongest MFA you have and monitor it closely.

## Practice

1. Classify five authentication methods by factor.
2. Explain why a hardware security key resists phishing better than a one-time code.
3. Design three roles for a small company and list their permissions.

## Common mistake

Granting broad access to avoid tickets. Convenience now becomes risk later, and access reviews are how you pay it back.
