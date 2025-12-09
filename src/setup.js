import { logger } from './utils/logger.js';
import { loadConfig } from './utils/config.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setup() {
    logger.info('Setting up Valorant Shop Bot...');

    try {
        // Create necessary directories
        const directories = ['data', 'logs'];
        
        for (const dir of directories) {
            const dirPath = path.join(process.cwd(), dir);
            try {
                await fs.access(dirPath);
            } catch {
                await fs.mkdir(dirPath, { recursive: true });
                logger.info(`Created directory: ${dir}`);
            }
        }

        // Check environment variables
        const requiredEnvVars = ['DISCORD_TOKEN', 'CLIENT_ID'];
        const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

        if (missingVars.length > 0) {
            logger.error('Missing required environment variables:');
            missingVars.forEach(varName => {
                logger.error(`  - ${varName}`);
            });
            
            logger.info('\nPlease set these environment variables:');
            logger.info('1. Copy .env.example to .env');
            logger.info('2. Fill in your Discord bot credentials');
            logger.info('3. Run the setup again');
            
            return false;
        }

        // Load and validate config
        const config = loadConfig();
        
        if (!config.discord.token) {
            logger.error('Discord token not found in configuration');
            return false;
        }

        logger.info('✅ Setup completed successfully!');
        logger.info('\nNext steps:');
        logger.info('1. Start the bot with: npm start');
        logger.info('2. Invite the bot to your server');
        logger.info('3. Use /login to authenticate with your Riot account');
        
        return true;
    } catch (error) {
        logger.error('Setup failed:', error);
        return false;
    }
}

// Run setup if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    setup().then(success => {
        process.exit(success ? 0 : 1);
    });
}

export { setup };