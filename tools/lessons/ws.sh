#!/bin/bash
# ws.sh "command" : starts the local test server on port 8765, runs the command, stops the server again
( cd "$(dirname "$0")/../.." && exec python3 -m http.server 8765 >/dev/null 2>&1 ) & SP=$!
sleep 1; bash -c "$1"; R=$?; kill $SP 2>/dev/null; exit $R
