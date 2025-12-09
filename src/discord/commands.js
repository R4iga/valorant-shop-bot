import { REST, Routes } from 'discord.js';
import { SlashCommandBuilder } from '@discordjs/builders';
import { logger } from '../utils/logger.js';

export async function registerCommands(client) {
    const commands = [
        new SlashCommandBuilder()
            .setName('login')
            .setDescription('Login to your Riot account')
            .addStringOption(option => 
                option.setName('username')
                    .setDescription('Your Riot username')
                    .setRequired(true))
            .addStringOption(option => 
                option.setName('password')
                    .setDescription('Your Riot password')
                    .setRequired(true)),
        
        new SlashCommandBuilder()
            .setName('shop')
            .setDescription('Check your Valorant daily shop'),
        
        new SlashCommandBuilder()
            .setName('bundles')
            .setDescription('View current featured bundles'),
        
        new SlashCommandBuilder()
            .setName('balance')
            .setDescription('Check your Valorant points and Radianite balance'),
        
        new SlashCommandBuilder()
            .setName('logout')
            .setDescription('Logout from your Riot account'),
        
        new SlashCommandBuilder()
            .setName('alert')
            .setDescription('Set an alert for a specific skin')
            .addStringOption(option => 
                option.setName('skin')
                    .setDescription('Skin name to set alert for')
                    .setRequired(true)),
        
        new SlashCommandBuilder()
            .setName('alerts')
            .setDescription('View your active skin alerts'),
        
        new SlashCommandBuilder()
            .setName('removealert')
            .setDescription('Remove a skin alert')
            .addStringOption(option => 
                option.setName('skin')
                    .setDescription('Skin name to remove alert for')
                    .setRequired(true))
    ];

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

    try {
        logger.info('Started refreshing application (/) commands.');

        if (process.env.GUILD_ID) {
            // Register for specific guild (faster for testing)
            await rest.put(
                Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
                { body: commands },
            );
            logger.info('Successfully registered guild commands.');
        } else {
            // Register globally
            await rest.put(
                Routes.applicationCommands(process.env.CLIENT_ID),
                { body: commands },
            );
            logger.info('Successfully registered global commands.');
        }
    } catch (error) {
        logger.error('Error registering commands:', error);
    }
}