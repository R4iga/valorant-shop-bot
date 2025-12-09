# Valorant Shop Bot v2.0

An advanced Discord bot for checking Valorant shop, bundles, balance, and more with beautiful embeds and skin images.

## Features

- 🛒 **Daily Shop** - View your daily Valorant shop with skin names and prices
- 🎁 **Bundles** - Check current featured bundles
- 💰 **Balance** - View your Valorant Points and Radianite balance
- 🔔 **Skin Alerts** - Get notified when specific skins appear in your shop (coming soon)
- 🖼️ **Skin Images** - Beautiful displays with skin icons and images
- 🔐 **Secure Auth** - Safe authentication with session management
- 🌍 **Multi-region** - Support for all Valorant regions
- ⚡ **Fast** - Optimized API calls and caching

## Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Bot
```bash
# Copy the example files
cp .env.example .env
cp config.json.example config.json

# Edit .env with your Discord bot credentials
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_bot_client_id_here
GUILD_ID=your_server_id_here  # Optional, for faster command registration
```

### 3. Run Setup
```bash
npm run setup
```

### 4. Start Bot
```bash
npm start
```

## Discord Bot Setup

### Create Discord Application
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **"New Application"** and give it a name
3. Go to **"Bot"** section and click **"Add Bot"**
4. Copy the **Bot Token** to your `.env` file
5. Enable **Message Content Intent** and **Server Members Intent**

### Invite Bot to Server
1. In your application, go to **"OAuth2" → "URL Generator"**
2. Select scopes: `bot` and `applications.commands`
3. Select permissions: `Send Messages`, `Embed Links`, `Use Application Commands`
4. Copy the URL and invite the bot to your server

## Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/login` | Login to your Riot account | `/login username:your_username password:your_password` |
| `/shop` | View your daily shop | `/shop` |
| `/bundles` | View featured bundles | `/bundles` |
| `/balance` | Check your VP/RP balance | `/balance` |
| `/logout` | Logout from Riot account | `/logout` |
| `/alert` | Set skin alert (coming soon) | `/alert skin:Reaver Vandal` |
| `/alerts` | View your alerts (coming soon) | `/alerts` |
| `/removealert` | Remove skin alert (coming soon) | `/removealert skin:Reaver Vandal` |

## Configuration

### Environment Variables (.env)
- `DISCORD_TOKEN` - Your Discord bot token
- `CLIENT_ID` - Your Discord application ID
- `GUILD_ID` - Your server ID (optional, for faster testing)
- `PORT` - Web server port (default: 3000)
- `LOG_LEVEL` - Logging level (ERROR, WARN, INFO, DEBUG)

### Config File (config.json)
```json
{
  "discord": {
    "token": "your_discord_token",
    "clientId": "your_client_id",
    "guildId": "your_guild_id"
  },
  "valorant": {
    "region": "na",
    "language": "en-US"
  },
  "features": {
    "autoShopRefresh": true,
    "skinAlerts": true,
    "maxAccountsPerUser": 3
  },
  "server": {
    "port": 3000,
    "healthCheck": true
  }
}
```

## Security

- User credentials are encrypted and stored securely
- Sessions automatically expire after 24 hours
- No sensitive data is logged
- Bot uses official Riot Games APIs

## Development

### Project Structure
```
src/
├── index.js          # Main bot entry point
├── discord/          # Discord-related code
│   ├── commands.js   # Slash command registration
│   └── handlers.js   # Command handlers
├── valorant/         # Valorant API integration
│   └── api.js        # Valorant API wrapper
├── utils/            # Utility functions
│   ├── config.js     # Configuration management
│   ├── logger.js     # Logging system
│   └── sessions.js   # User session management
└── data/             # Data storage
    └── sessions.json  # User sessions
```

### Scripts
- `npm start` - Start bot
- `npm run dev` - Start with auto-restart on file changes
- `npm run setup` - Run initial setup

## Troubleshooting

### Bot Won't Start
- Check that all environment variables are set
- Ensure Discord token is valid
- Verify Node.js version (16.6+ required)

### Commands Don't Appear
- Make sure bot has `applications.commands` scope
- Wait up to 1 hour for global command registration
- Use GUILD_ID for instant registration in testing

### Authentication Issues
- Verify Riot credentials are correct
- Check if 2FA is enabled on your account
- Try logging in again after a few minutes

### API Errors
- Valorant API may be temporarily unavailable
- Check your internet connection
- Try again later

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you need help:
- Check the troubleshooting section
- Open an issue on GitHub
- Join our Discord server (link coming soon)

## Disclaimer

This bot is not affiliated with Riot Games or Valorant. Use at your own risk.