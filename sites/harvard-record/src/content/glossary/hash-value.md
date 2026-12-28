---
term: "Hash value"
short: "A short string of characters computed from a file's exact contents, used like a fingerprint to check whether two copies are the same or whether a file has changed."
category: "Records and sourcing"
aliases: ["Hash", "Checksum", "SHA-256", "MD5", "Digital fingerprint", "Hashing"]
related: ["provenance", "sample-custody", "duplicate-and-thread", "document-forensics", "metadata", "document-release"]
checked: "2026-12-28"
---

A hash function takes any file and produces a fixed-length value, the hash, written as a string of
letters and numbers. The same file always produces the same hash. Changing even one character in the
file produces a completely different hash. Common functions include SHA-256 and the older MD5 and
SHA-1, which are still used to detect duplicates. A 2006 paper from the National Institute of
Standards and Technology said that researchers had successfully attacked MD5 and SHA-1, and that
using them for purposes such as digital signatures was no longer advisable.

Hashes have several uses in records work. Forensic examiners take the hash of a drive or file when
they copy it, so they can later show that the copy matches and has not changed. Lawyers use hashes
to remove exact duplicates from large document collections. Researchers publishing a dataset or a
document release can list hashes so that others can check that their copy matches.

A matching hash makes it highly improbable that two files differ in content. It does not by itself
show where the file came from, who made it or whether its contents are true. Two copies of the same
document can have different hashes if one was printed and scanned, or if re-saving it or editing its
metadata changed the data in the file, so a mismatch is not by itself evidence of alteration of the
substance.
