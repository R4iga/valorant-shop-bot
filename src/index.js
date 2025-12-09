import { Client, GatewayIntentBits, REST, Routes } from 'discord.js';
import { config } from 'dotenv';
import express from 'express';
import cron from 'node-cron';
import { registerCommands } from './discord/commands.js';
import { handleInteraction } from './discord/handlers.js';
import { ValorantAPI } from './valorant/api.js';
import { loadConfig, saveConfig } from './utils/config.js';
import { logger } from './utils/logger.js';

// Load environment variables
config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Discord client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
    ]
});

// Load configuration
const botConfig = loadConfig();
const valorantAPI = new ValorantAPI();

// Store user sessions
const userSessions = new Map();

client.once('ready', async () => {
    logger.info(`Logged in as ${client.user.tag}`);
    
    // Register slash commands
    await registerCommands(client);
    
    // Initialize Valorant API
    await valorantAPI.initialize();
    
    // Schedule daily shop refresh check
    cron.schedule('0 */6 * * *', async () => {
        logger.info('Checking for shop updates...');
        // Check for shop updates and notify users with alerts
    });
    
    logger.info('Bot is ready!');
});

client.on('interactionCreate', async (interaction) => {
    await handleInteraction(interaction, userSessions, valorantAPI);
});

// Express server for health checks
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    logger.info(`Express server running on port ${PORT}`);
});

// Error handling
process.on('unhandledRejection', (error) => {
    logger.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', (error) => {
    logger.error('Uncaught exception:', error);
    process.exit(1);
});

// Login to Discord
client.login(process.env.DISCORD_TOKEN);

export { client, userSessions, valorantAPI };