# Discord Bot Setup Guide

## Step 1: Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **"New Application"** in the top right
3. Enter your bot name (e.g., "Valorant Shop Bot")
4. Click **"Create"**

## Step 2: Create Bot Account

1. In your application dashboard, click **"Bot"** in the left sidebar
2. Click **"Add Bot"** and confirm by clicking **"Yes, do it!"**
3. Under bot username, you can customize your bot's name and icon

## Step 3: Get Bot Token

1. In the Bot section, click **"Reset Token"** (or "View Token" if first time)
2. Copy the token - **this is your DISCORD_TOKEN**
3. Keep this token secure and never share it publicly

## Step 4: Enable Privileged Intents

1. In the Bot section, scroll down to **"Privileged Gateway Intents"**
2. Enable these intents:
   - ✅ **Server Members Intent**
   - ✅ **Message Content Intent**
   - ✅ **Presence Intent** (optional)

## Step 5: Invite Bot to Server

1. In the left sidebar, click **"OAuth2"** → **"URL Generator"**
2. Select these scopes:
   - ✅ **bot**
   - ✅ **applications.commands**
3. Under "Bot Permissions", select:
   - ✅ **Send Messages**
   - ✅ **Read Message History**
   - ✅ **Embed Links**
   - ✅ **Use Application Commands**
4. Copy the generated URL and paste it in your browser
5. Select your server and authorize the bot

## Step 6: Get Server IDs

1. **Get Client ID**: In your application dashboard, the Client ID is displayed at the top
2. **Get Server ID**: 
   - In Discord, go to User Settings → Advanced → Enable Developer Mode
   - Right-click your server icon and click "Copy Server ID"

## Step 7: Set Up Riot Games API

1. Go to [Riot Games Developer Portal](https://developer.riotgames.com/)
2. Sign in with your Riot account
3. Click **"My Applications"** → **"New Application"**
4. Fill in application details:
   - Name: "Valorant Shop Bot"
   - Description: "Discord bot for checking Valorant shop"
5. After creation, go to **"API Keys"** tab
6. Copy your **Production API Key** (this is your RIOT_CLIENT_ID)
7. Note: Riot may require additional verification for production access

## Step 8: Configure Environment Variables

1. Navigate to your bot folder: `C:\valorant-shop-bot`
2. Open the `.env` file
3. Replace the placeholder values with your actual credentials:

```env
DISCORD_TOKEN=your_discord_token_here
CLIENT_ID=your_discord_client_id_here
GUILD_ID=your_discord_guild_id_here
RIOT_CLIENT_ID=your_riot_client_id_here
RIOT_CLIENT_SECRET=your_riot_client_secret_here
PORT=3000
```

## Step 9: Install Dependencies

1. Open Command Prompt or PowerShell
2. Navigate to your bot folder:
   ```cmd
   cd C:\valorant-shop-bot
   ```
3. Install required packages:
   ```cmd
   npm install
   ```

## Step 10: Run the Bot

1. In the same terminal, start the bot:
   ```cmd
   npm start
   ```
2. You should see: `Logged in as [YourBotName]#1234`
3. The bot is now online and ready to use!

## Step 11: Test the Bot

1. In your Discord server, type `/` to see available commands
2. Try these commands:
   - `/login username:your_riot_username password:your_riot_password`
   - `/shop` (after logging in)
   - `/logout` (to clear your session)

## Troubleshooting

### Bot Won't Start
- Check that all environment variables are filled correctly
- Ensure Discord token is valid and not expired
- Verify Node.js is installed (v16 or higher)

### Commands Don't Appear
- Make sure you enabled "Application Commands" scope when inviting
- Wait up to 1 hour for commands to register globally
- For instant registration, use the Guild ID in your .env file

### Authentication Fails
- Verify Riot credentials are correct
- Check if Riot API access is properly configured
- Ensure 2FA is enabled on your Riot account if required

### Bot Has No Permissions
- Re-invite the bot with proper permissions
- Check that the bot has the required roles in your server

## Security Notes

- Never commit your `.env` file to Git
- Use environment variables for all sensitive data
- Consider using a database for production instead of in-memory sessions
- Regularly rotate your API keys and tokens

## Production Deployment

For production use, consider:
- Using a proper database (MongoDB, PostgreSQL)
- Implementing token refresh logic
- Adding rate limiting
- Using a hosting service (Heroku, AWS, DigitalOcean)
- Setting up proper logging and monitoring