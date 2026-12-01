---
case: chat-dead-after-server-restart
date: 2026-12-01
area: qa-office / chat (public/chat.js, OfficeServer token)
type: mistake
skill: coding-partner
---

Nangyari:  The owner: "bakit hindi na nagana yung chat natin sa dashboard??" right after I restarted the live server at about 07:50 to load the sim clock.
Dahilan:   The server makes a new random token at every start and puts it in the page. The owner's open tab still had the old one: with a fresh token /chat/info and /chat/events gave 200, with the old token /chat/info gave 403, checked on 4321. Each of my restarts (several since 11/30) killed the chat in every open tab until a reload.
Ayos:      chat.js re-reads the token from `/` on any 403 and retries once, and does the same before each events reconnect (a same-origin read; other sites still can't see the page). Tested on 4334: open the page, restart the server (the token changes), send without a reload, and the reply was "HEALED".
Rule:      When a page holds a per-start secret (token, nonce), restarting the server must not break open pages: refresh the secret on a 403, and test "restart, then use without a reload" before handing over. After restarting a live server for the owner, say that open tabs need one Ctrl+F5 if the page code itself changed.
Short:     A per-start token must refresh itself on 403; test restart-then-use; tell the owner when a restart needs a Ctrl+F5.
Promoted:  not promoted: qa-office only
