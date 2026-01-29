#!/bin/bash
# Check Steam Deck refurbished stock

PAGE=$(curl -s "https://store.steampowered.com/sale/steamdeckrefurbished/")
LOG_FILE="/home/brock/clawd/steamdeck-stock.log"
LAST_STATE=$(cat "$LOG_FILE" 2>/dev/null || echo "")

# Check for 64GB and 256GB LCD models (look for them WITHOUT "Out of stock" text)
IN_STOCK=""

# Check 64GB
if echo "$PAGE" | grep -A2 "Steam Deck 64 GB LCD" | grep -q "Out of stock"; then
    :
else
    if echo "$PAGE" | grep -q "Steam Deck 64 GB LCD"; then
        IN_STOCK="64GB"
    fi
fi

# Check 256GB
if echo "$PAGE" | grep -A2 "Steam Deck 256 GB LCD" | grep -q "Out of stock"; then
    :
else
    if echo "$PAGE" | grep -q "Steam Deck 256 GB LCD"; then
        if [ -n "$IN_STOCK" ]; then
            IN_STOCK="${IN_STOCK}+256GB"
        else
            IN_STOCK="256GB"
        fi
    fi
fi

# If in stock and not previously alerted
if [ -n "$IN_STOCK" ] && [ "$LAST_STATE" != "$IN_STOCK" ]; then
    echo "IN STOCK: $IN_STOCK at $(date)" >> /home/brock/clawd/steamdeck-alerts.log
    echo "$IN_STOCK" > "$LOG_FILE"
    
    # Create a notification file for the main session to pick up
    echo "STEAM DECK $IN_STOCK IN STOCK! https://store.steampowered.com/sale/steamdeckrefurbished/" > /home/brock/clawd/.steamdeck-alert
    
    echo "Alert: Steam Deck $IN_STOCK is in stock!"
else
    echo "out of stock" > "$LOG_FILE"
fi
