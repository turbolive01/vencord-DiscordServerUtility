# DiscordServerUtility

A powerful Vencord plugin that allows you to back up, migrate, and clone Discord servers with all their channels, roles, permissions, and community features.

[![Version](https://img.shields.io/github/v/release/turbolive01/vencord-DiscordServerUtility?style=for-the-badge&color=5865F2&label=version)](https://github.com/turbolive01/vencord-DiscordServerUtility/releases)
[![Downloads](https://img.shields.io/github/downloads/turbolive01/vencord-DiscordServerUtility/total?style=for-the-badge&color=5865F2)](https://github.com/turbolive01/vencord-DiscordServerUtility/releases)

---

## Features

| Feature | Description |
|---------|-------------|
| **Channel Cloning** | Clones all channels including categories, text, voice, and stage channels |
| **Role Cloning** | Copies all roles with their colors, permissions, and hierarchy |
| **Permission Sync** | Preserves channel permission overwrites for roles |
| **Community Features** | Automatically enables community features if the source server has them |
| **Live Progress** | Real-time progress bar and notifications during cloning |
| **Update Checker** | Automatic update notifications when new versions are available |

---

### Included
- Server name, icon, banner, and splash
- All roles with colors, icons, and permissions
- Stickers & Soundboard sounds
- All channel categories
- Text channels with topics, slowmode, and NSFW settings
- Voice channels with bitrate and user limits
- Stage channels
- Forum channels with tags, layouts, and default reactions
- Channel permission overwrites
- Community features (rules channel, updates channel)
- Server description
- **Onboarding Settings** (prompts, options, roles, default channels)
- **Smart Emoji Extractor**: Automatically detects, downloads, and maps any custom emojis used in the Server Description, Roles, Channels, and Onboarding settings.
- Clone to existing server (with overwrite confirmation, or "Resume" mode)

### Not Included
- Messages and message history
- Members and their individual assigned roles
- Threads
- Unused Emojis (To save rate limits, emojis not used in the server's configuration are ignored)
- Webhooks
- Integrations / Bots
- Bans

---

## Installation

1. Navigate to your Vencord `src/userplugins` directory:
   ```bash
   cd src/userplugins
   ```
2. Clone this repository:
   ```bash
   git clone https://github.com/turbolive01/vencord-DiscordServerUtility.git
   ```
3. Return to the Vencord root folder and build:
   ```bash
   cd ../..
   pnpm build
   ```
4. Restart Discord, open **Vencord Settings → Plugins**, and enable **DiscordServerUtility**.

---

## Important Notes

1. **Rate limits** may slow down the process for large servers

---

## Author

**TurboLive01**
- GitHub: [@turbolive01](https://github.com/turbolive01)
