#!/usr/bin/env python3
"""Check Steam Deck refurbished stock and send email alert via gog."""

import subprocess
import os
import urllib.request
from datetime import datetime

URL = "https://store.steampowered.com/sale/steamdeckrefurbished/"
LOG_FILE = "/home/brock/clawd/steamdeck-stock.log"
ALERT_LOG = "/home/brock/clawd/steamdeck-alerts.log"

def run_gog(args):
    """Run gog command and return output."""
    try:
        result = subprocess.run(
            ['gog'] + args,
            capture_output=True,
            text=True,
            env={**os.environ, 'GOG_ACCOUNT': 'brockclawdbot@gmail.com'}
        )
        return result.returncode == 0, result.stdout, result.stderr
    except FileNotFoundError:
        return False, "", "gog not found"

def send_email_gog(to_email, subject, body):
    """Send email using gog CLI."""
    # Write body to temp file
    with open('/tmp/steamdeck-email.txt', 'w') as f:
        f.write(body)
    
    success, _, err = run_gog([
        'gmail', 'send',
        '--to', to_email,
        '--subject', subject,
        '--body-file', '/tmp/steamdeck-email.txt'
    ])
    
    return success

def check_stock():
    """Check if 64GB or 256GB LCD Steam Deck is in stock."""
    try:
        with urllib.request.urlopen(URL, timeout=10) as response:
            page = response.read().decode('utf-8')
    except Exception as e:
        print(f"Failed to fetch page: {e}")
        return None
    
    models_in_stock = []
    
    # Find 64GB section
    if 'Steam Deck 64 GB LCD' in page:
        idx = page.find('Steam Deck 64 GB LCD')
        snippet = page[idx:idx+500]
        if 'Out of stock' not in snippet[:300]:
            models_in_stock.append('64GB LCD')
    
    # Find 256GB section
    if 'Steam Deck 256 GB LCD' in page:
        idx = page.find('Steam Deck 256 GB LCD')
        snippet = page[idx:idx+500]
        if 'Out of stock' not in snippet[:300]:
            models_in_stock.append('256GB LCD')
    
    return models_in_stock if models_in_stock else None

def main():
    in_stock = check_stock()
    
    with open(LOG_FILE, 'r') as f:
        last_state = f.read().strip()
    
    current_state = 'out of stock' if not in_stock else ','.join(in_stock)
    
    if in_stock and last_state != current_state:
        # New stock detected!
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        with open(ALERT_LOG, 'a') as f:
            f.write(f"{','.join(in_stock)} IN STOCK at {timestamp}\n")
        
        with open(LOG_FILE, 'w') as f:
            f.write(current_state)
        
        subject = "🎮 Steam Deck Refurbished IN STOCK!"
        body = f"""Good news! The following Steam Deck model(s) are in stock:

• {', '.join(in_stock)}

Order now: {URL}

--
Automated stock checker ({timestamp})"""
        
        if send_email_gog('tbrockb@gmail.com', subject, body):
            print(f"Email sent: {', '.join(in_stock)} in stock!")
        else:
            print(f"Stock found but email may have failed: {', '.join(in_stock)}")
    elif not in_stock:
        # Still out of stock
        with open(LOG_FILE, 'w') as f:
            f.write('out of stock')
        print("Still out of stock")

if __name__ == '__main__':
    main()
