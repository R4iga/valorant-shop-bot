const { Client, GatewayIntentBits, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const userSessions = new Map();

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}`);
    registerCommands();
});

async function registerCommands() {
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
            .setDescription('Check your Valorant shop'),
        
        new SlashCommandBuilder()
            .setName('logout')
            .setDescription('Logout from your Riot account')
    ];

    await client.application.commands.set(commands);
}

async function riotAuth(username, password) {
    try {
        const response = await axios.post('https://auth.riotgames.com/api/v1/authorization', {
            client_id: process.env.RIOT_CLIENT_ID,
            client_secret: process.env.RIOT_CLIENT_SECRET,
            grant_type: 'password',
            username: username,
            password: password,
            scope: 'openid profile email'
        });
        
        return response.data;
    } catch (error) {
        console.error('Riot auth error:', error.response?.data || error.message);
        throw new Error('Authentication failed');
    }
}

async function getValorantShop(accessToken) {
    try {
        const response = await axios.get('https://store.valorant-api.com/v1/storefront', {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
        
        return response.data;
    } catch (error) {
        console.error('Valorant shop error:', error.response?.data || error.message);
        throw new Error('Failed to fetch shop data');
    }
}

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    if (commandName === 'login') {
        const username = interaction.options.getString('username');
        const password = interaction.options.getString('password');

        await interaction.deferReply({ ephemeral: true });

        try {
            const authData = await riotAuth(username, password);
            userSessions.set(interaction.user.id, {
                accessToken: authData.access_token,
                refreshToken: authData.refresh_token,
                username: username
            });

            await interaction.editReply({
                content: 'Successfully logged in to your Riot account!'
            });
        } catch (error) {
            await interaction.editReply({
                content: 'Login failed. Please check your credentials.'
            });
        }
    }

    if (commandName === 'shop') {
        await interaction.deferReply();

        const session = userSessions.get(interaction.user.id);
        
        if (!session) {
            await interaction.editReply({
                content: 'Please login first using `/login` command.'
            });
            return;
        }

        try {
            const shopData = await getValorant(session.accessToken);
            
            const embed = new EmbedBuilder()
                .setTitle('Valorant Shop')
                .setColor('#FF4654')
                .setTimestamp();

            if (shopData.offers) {
                shopData.offers.forEach((offer, index) => {
                    embed.addFields({
                        name: `Item ${index + 1}`,
                        value: offer.name || 'Unknown Item',
                        inline: true
                    });
                });
            }

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            await interaction.editReply({
                content: 'Failed to fetch shop data. Please try logging in again.'
            });
        }
    }

    if (commandName === 'logout') {
        userSessions.delete(interaction.user.id);
        await interaction.reply({
            content: 'Successfully logged out from your Riot account.',
            ephemeral: true
        });
    }
});

app.get('/auth/callback', (req, res) => {
    res.send('Authentication successful! You can return to Discord.');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

client.login(process.env.DISCORD_TOKEN);