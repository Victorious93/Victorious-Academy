---
{
  "id": 6,
  "title": "Pro: building, testing, tuning and securing Java",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why commit the Gradle or Maven wrapper?",
      "options": [
        "Everyone builds with the same tool version",
        "It makes the code smaller",
        "It encrypts dependencies"
      ],
      "answer": 0,
      "explanation": "Reproducible builds avoid works-on-my-machine problems."
    },
    {
      "question": "What is the safe way to put user input in a SQL query?",
      "options": [
        "String concatenation with quotes escaped by hand",
        "A PreparedStatement with placeholders",
        "A longer password"
      ],
      "answer": 1,
      "explanation": "Parameters are sent separately from the SQL text."
    },
    {
      "question": "Why is deserializing untrusted Java objects dangerous?",
      "options": [
        "It is always slow",
        "It loses precision",
        "It can lead to remote code execution"
      ],
      "answer": 2,
      "explanation": "Prefer explicit formats such as JSON with type checks and filters."
    },
    {
      "question": "What is JMH for?",
      "options": [
        "Reliable micro-benchmarks that account for JIT warm-up",
        "Packaging a JAR",
        "Formatting code"
      ],
      "answer": 0,
      "explanation": "Naive timing loops are misleading on a JIT-compiled runtime."
    },
    {
      "question": "Which hashing approach suits storing passwords?",
      "options": [
        "A single plain SHA-256",
        "A slow salted function such as PBKDF2, bcrypt or Argon2",
        "Base64 encoding"
      ],
      "answer": 1,
      "explanation": "Slowness and a salt make guessing attacks expensive."
    },
    {
      "question": "Which class should generate security tokens?",
      "options": [
        "Random",
        "Math.random",
        "SecureRandom"
      ],
      "answer": 2,
      "explanation": "The plain random classes are predictable."
    },
    {
      "question": "What should you do before tuning performance?",
      "options": [
        "Profile to find the real bottleneck",
        "Rewrite in another language",
        "Add more threads"
      ],
      "answer": 0,
      "explanation": "Flight Recorder, thread dumps and GC logs show where time goes."
    }
  ]
}
---

## In plain words

A professional project builds the same way on every machine, has tests that run on every change, is measured before it is tuned, and treats input as hostile. This lesson is the checklist for all four.

## Learn

**Build tools.** Real projects use **Maven** (`pom.xml`, convention over configuration) or **Gradle** (`build.gradle.kts`, flexible and fast with caching) to download dependencies, compile, test and package a JAR. Commit the **wrapper** (`mvnw` or `gradlew`) so everyone uses the same tool version, and pin dependency versions. Keep a separate list of direct dependencies and scan them for known vulnerabilities in CI.

**Testing.** **JUnit 5** is the standard test framework, with `@Test`, assertions and parameterised tests; **Mockito** replaces collaborators with fakes, and Testcontainers runs real databases in tests. Keep unit tests fast and independent, test behaviour and edge cases (empty, null, boundary, error), and design for testability by passing dependencies in through constructors instead of creating them inside.

**Performance.** Measure before tuning. The JDK ships **Java Flight Recorder** and `jcmd`/`jstack` for profiles and thread dumps, and `-Xlog:gc` prints garbage-collection activity. Common wins are a better algorithm, avoiding repeated work and unnecessary object creation in hot loops, and sizing the heap (`-Xmx`) deliberately. Use **JMH** for trustworthy micro-benchmarks, because naive timing is distorted by JIT warm-up.

**Security.** Never build SQL by joining strings: use `PreparedStatement` with `?` placeholders (this needs a JDBC driver, which is not part of the JDK). Treat **Java serialization** (`ObjectInputStream`) of untrusted data as dangerous, because it has a long history of remote-code-execution bugs; prefer JSON with explicit types and a deserialization filter. Store passwords with a slow salted hash such as PBKDF2, bcrypt or Argon2, never plain text or a bare SHA. Use `SecureRandom` for tokens, compare secrets in constant time, keep secrets out of source control, and log carefully so you never write passwords or tokens.

## Worked example

Hashing a password with the JDK's PBKDF2 and checking it:

```java
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.HexFormat;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class Hash {
    static byte[] hash(char[] password, byte[] salt) throws Exception {
        var spec = new PBEKeySpec(password, salt, 600_000, 256);
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
    }

    public static void main(String[] args) throws Exception {
        byte[] salt = new byte[16];
        new SecureRandom().nextBytes(salt);
        byte[] a = hash("correct horse".toCharArray(), salt);
        byte[] b = hash("correct horse".toCharArray(), salt);
        System.out.println(a.length * 8 + " bits, same input same hash: " + Arrays.equals(a, b));
        System.out.println(MessageDigest.isEqual(a, hash("wrong".toCharArray(), salt)));
        System.out.println(HexFormat.of().formatHex(salt).length());
    }
}
```

It prints `256 bits, same input same hash: true`, then `false`, then `32`. [Likely] The iteration count of 600,000 is in line with current OWASP guidance for PBKDF2 with SHA-256, but guidance changes, so check it before you ship. Store the salt and parameters next to the hash.

## Going deeper: operating a Java service

Package as a container or runnable JAR, set memory limits so the JVM sizes its heap correctly (modern JVMs are container-aware), add health and readiness endpoints, and emit structured logs with a correlation id. Treat configuration as input: validate it at start-up and fail fast. Keep an eye on **dependency risk**: transitive libraries are part of your attack surface, so update regularly and read release notes for breaking changes. Plan upgrades from one LTS to the next before support ends, and run your tests on the new version in CI well ahead of time.

## Practice

1. Create a small Maven or Gradle project with one JUnit test and run it from the command line.
2. Write tests for a method with empty, null and boundary inputs.
3. Run a program with `-Xlog:gc` and read one collection line.
4. Search a codebase for string-built SQL and `ObjectInputStream` and decide what to replace.

## Common mistake

Tuning from a guess. Profile first, change one thing and measure again; most slow code is slow somewhere you did not expect.
