# HEARTBEAT.md

# Keep this file empty (or with only comments) to skip heartbeat API calls.
# Add tasks below when you want the agent to check something periodically.

## Dashboard Check
- Check if dashboard returns 200 (curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
- Restart if not responding (cd /home/brock/clawd/projects/dashboard-app && npm run dev &)

## Steam Deck Stock Check
- Run python3 /home/brock/clawd/scripts/check-steamdeck.py
- Alert if stock detected (check /home/brock/clawd/.steamdeck-alert)

## IP Address Check
- Run `hostname -I` and alert if IP differs from last known IP
