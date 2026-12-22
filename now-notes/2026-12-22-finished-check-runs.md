Status: GitHub sometimes leaves a finished check saying it is still in progress. The hourly stray guard now treats a check run that has a result and an end time as finished, and judges it by that result, so a fully green pull request is no longer held for ever. A failed one still holds the merge, and one with no result yet is still running.

Changed: The fault was seen in content-engine (#1065), and this guard reads checks the same way.

Next: Send the first Brain Food on Saturday 26 December. Krish approves this week's piece on Control Centre's Content tab, so it is live by Friday 25 December (content-engine files no edition without a live piece), then approves the Brain Food card once `python3 growth.py run edition readiness` in growth-makeyourmindup answers 4 of 4. Proof: `/.well-known/publication.json` reads `"sending": true`.

North Star check (2026-12-22): holds.
