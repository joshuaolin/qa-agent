---
case: live-chat-test-leaked-into-the owner's-tab
date: 2026-12-01
area: qa-office browser chat / testing on the live server
type: mistake
skill: coding-partner
---

Nangyari:  To prove the chat's question card, mid-turn send and Stop, I drove the LIVE server on 4321 through its API (/chat/send, /chat/answer, /chat/stop). The owner had the dashboard open. The owner's tab received the broadcast `session` event, saved my test session as the owner's own, and showed my test prompts, including a deliberate write to C:\Windows that failed with EPERM. The owner then asked that chat how to stop the EPERM and gave a directive (user-folders-only) about my test, not about the owner's work.
Dahilan:   Every SSE client of the live server gets every chat event, and chat.js saves any `session` id it sees. I checked that the chat was idle, not whether a tab was open, and I didn't tell the owner a test was running. A test on a shared live channel is a side effect (coding-partner rule 4).
Ayos:      Told the owner what the owner saw and to press "new" so the owner's next message doesn't resume my test session. The tests themselves passed and were reset.
Rule:      Test a live service's interactive paths on a separate instance (its own port and, for the chat, a scratch cwd), never on the copy the owner has open. If only the live one can prove it, tell the owner first and wait for the owner's go. A deliberate failure (EPERM, denied write) in a test must be labelled as a test where the owner can see it.
Promoted:  pending the owner's go (coding-partner safety.md, "Testing next to a live copy", with launcher-test-blamed-wrong-cause)
