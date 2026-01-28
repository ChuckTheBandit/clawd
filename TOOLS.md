# TOOLS.md - Local Notes

Skills define *how* tools work. This file is for *your* specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:
- Camera names and locations
- SSH hosts and aliases  
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras
- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH
- home-server → 192.168.1.100, user: admin

### TTS
- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

### Brave Search API
- Key: BSAgxArBMgO30ylU1PO_m7cLGIJ01Aq (set in systemd service, persists across sessions)
- **Usage:** `web_search` tool for finding businesses, contact info, emails
- **Rate limit:** ~1 request/second on free tier
- **Common queries:**
  - `"Business Name Memphis TN email contact"`
  - `"Business Name Memphis TN phone address"`
  - `"type of business memphis tn without website"`

### Web Fetch
- **Usage:** `web_fetch` tool for extracting content from URLs
- **Extract mode:** `markdown` (default) or `text`
- **Common use:** Fetch website content to check for booking/e-commerce, extract emails

### OpenCode CLI
- Location: `/home/brock/.opencode/bin/opencode`
- Usage: Run with `pty=true` for TUI, then type prompt and press Enter
- Always use this for coding tasks when asked

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

Add whatever helps you do your job. This is your cheat sheet.
