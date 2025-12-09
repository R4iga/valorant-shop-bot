# Valorant Shop Discord Bot

A Discord bot that allows users to login with their Riot Games account and check their Valorant shop.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   - `DISCORD_TOKEN`: Your Discord bot token
   - `CLIENT_ID`: Your Discord application ID
   - `GUILD_ID`: Your Discord server ID
   - `RIOT_CLIENT_ID`: Your Riot Games client ID
   - `RIOT_CLIENT_SECRET`: Your Riot Games client secret

3. Start the bot:
   ```bash
   npm start
   ```

## Commands

- `/login <username> <password>` - Login to your Riot account
- `/shop` - Check your Valorant shop
- `/logout` - Logout from your Riot account

## Security Notes

- User credentials are stored in memory only
- Sessions are cleared when the bot restarts
- Consider implementing token refresh for production use