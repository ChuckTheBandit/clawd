#!/bin/bash
# Steam Deck stock check agent script
# Run by Clawdbot cron job

python3 /home/brock/clawd/scripts/check-steamdeck.py >> /home/brock/clawd/steamdeck-cron.log 2>&1
