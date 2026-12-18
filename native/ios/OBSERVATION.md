# Device evidence

One line per feature that lives in the built app. The status is one of exactly
two words: `OBSERVED` or `UNOBSERVED`. Nothing else is accepted.

- `OBSERVED` means the owner saw it work on a real phone, and the last column
  says what she saw, in her words.
- `UNOBSERVED` means nobody has ever seen it work. A feature in this state is
  allowed **one** build, ever. `require-observation.sh` refuses the next one.

`archive-and-upload.sh` runs the gate before it spends anything, and stamps the
build number it just produced onto every `UNOBSERVED` line, so the lock closes
by itself. Clearing it is not a code change and not a rebuild: it is the phone
answering, written down here.

Do not delete a line to get past the gate. A deleted line is a feature nobody is
watching, and that is how four builds were spent on a share entry that had never
once appeared in a share sheet.

| feature | status | build | what the owner saw |
| --- | --- | --- | --- |
| share-sheet | UNOBSERVED | 20261218053250 | not listed in the iPhone's share sheet |
| keyboard | UNOBSERVED | - | never seen in Settings → Keyboards |
| android-launch | UNOBSERVED | - | app crashes on launch |
| android-selection-chip | UNOBSERVED | - | never seen over a selected message |
