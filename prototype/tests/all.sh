#!/bin/sh
# Everything, before a push: rebuild, the gate, then the browser tests. sh prototype/tests/all.sh
cd "$(dirname "$0")/../.." || exit 1; fail=0
python3 prototype/build.py >/dev/null && python3 prototype/build.py --v2 >/dev/null && python3 prototype/build.py --v2 --fixture-listings >/dev/null || exit 1
node prototype/tests/gate.mjs || fail=1
for t in safety guard push embassies rsvp network address alerts i18n v2 holidays marketing design hero; do printf '%s: ' "$t"; python3 "prototype/tests/test_$t.py" > "/tmp/man-$t.log" 2>&1 && tail -1 "/tmp/man-$t.log" || { fail=1; echo FAILED; grep -i 'fail\|error' "/tmp/man-$t.log" | head -8; tail -2 "/tmp/man-$t.log"; }; done
[ $fail = 0 ] && echo "Ready to publish." || echo "Do not publish."; exit $fail
