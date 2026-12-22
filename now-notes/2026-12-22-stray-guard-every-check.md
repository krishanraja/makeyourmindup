Status: The hourly stray guard merges a pull request only when every check on its head commit is finished and green, whatever its name, and both Check and Repository operating context have run there. A pull request labelled keep is still never touched.

Changed: The guard counted only the run named Check, so on 29 November it merged #72 while its Repository operating context check was red. That is the only such merge in the last 60 closed pull requests. A new workflow on pull requests must now be named in the guard's list, and a test fails until it is.

Next: Send the first Brain Food on Saturday 26 December. Krish approves this week's piece on Control Centre's Content tab, so it is live by Friday 25 December (content-engine files no edition without a live piece), then approves the Brain Food card once `python3 growth.py run edition readiness` in growth-makeyourmindup answers 4 of 4. Proof: `/.well-known/publication.json` reads `"sending": true`.

North Star check (2026-12-22): holds.
