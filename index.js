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
        // First get authorization code
        const authResponse = await axios.post('https://auth.riotgames.com/api/v1/authorization', {
            client_id: 'play-valorant-web-prod',
            response_type: 'code',
            redirect_uri: 'https://playvalorant.com/opt_in',
            scope: 'openid profile email'
        }, {
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        // Extract cookies and continue with login
        const cookies = authResponse.headers['set-cookie']?.map(cookie => cookie.split(';')[0]).join('; ') || '';
        
        // Login with credentials
        const loginResponse = await axios.put('https://auth.riotgames.com/api/v1/authorization', {
            type: 'auth',
            username: username,
            password: password,
            remember: true
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Cookie': cookies,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        if (loginResponse.data.type === 'response' && loginResponse.data.parameters?.uri) {
            const uri = loginResponse.data.parameters.uri;
            const accessToken = uri.split('access_token=')[1]?.split('&')[0];
            
            if (!accessToken) {
                throw new Error('Failed to extract access token');
            }
            
            return {
                access_token: accessToken,
                expires_in: 3600
            };
        } else {
            throw new Error('Invalid login response');
        }
    } catch (error) {
        console.error('Riot auth error:', error.response?.data || error.message);
        if (error.response?.status === 401) {
            throw new Error('Invalid username or password');
        } else if (error.response?.status === 429) {
            throw new Error('Too many login attempts. Please try again later.');
        } else {
            throw new Error('Authentication failed. Please try again.');
        }
    }
}

async function getValorantShop(accessToken) {
    try {
        // Get player info and region
        const playerResponse = await axios.get('https://auth.riotgames.com/userinfo', {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        const puuid = playerResponse.data.sub;
        const region = playerResponse.data.affinities?.live || 'na';

        // Get entitlements token
        const entitlementsResponse = await axios.post('https://entitlements.auth.riotgames.com/api/token/v1', {}, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        const entitlementsToken = entitlementsResponse.data.entitlements_token;

        // Get store data
        const storeResponse = await axios.get(`https://pd.${region}.a.pvp.net/store/v2/storefront/${puuid}`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'X-Riot-Entitlements-JWT': entitlementsToken,
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        return storeResponse.data;
    } catch (error) {
        console.error('Valorant shop error:', error.response?.data || error.message);
        if (error.response?.status === 401) {
            throw new Error('Session expired. Please login again.');
        } else if (error.response?.status === 403) {
            throw new Error('Access denied. Please check your account status.');
        } else {
            throw new Error('Failed to fetch shop data. Please try again later.');
        }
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
                username: username,
                loginTime: Date.now()
            });

            await interaction.editReply({
                content: '✅ Successfully logged in to your Riot account!'
            });
        } catch (error) {
            console.error('Login command error:', error.message);
            await interaction.editReply({
                content: `❌ ${error.message}`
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
                .setTitle('🛒 Your Valorant Shop')
                .setColor('#FF4654')
                .setTimestamp()
                .setFooter({ text: 'Shop refreshes daily' });

            if (shopData.SkinsPanelLayout?.SingleItemOffers) {
                const skins = shopData.SkinsPanelLayout.SingleItemOffers;
                embed.setDescription('**Daily Store Items:**');
                
                for (let i = 0; i < skins.length; i++) {
                    const skinId = skins[i];
                    // You would need to fetch skin data from Valorant API to get names
                    embed.addFields({
                        name: `Slot ${i + 1}`,
                        value: `Skin ID: \`${skinId}\`\n*Fetching skin name...*`,
                        inline: true
                    });
                }
            }

            if (shopData.BonusStore) {
                embed.addFields({
                    name: '🎁 Bonus Store',
                    value: `${shopData.BonusStore.BonusOffers?.length || 0} bonus offers available`,
                    inline: false
                });
            }

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error('Shop command error:', error.message);
            await interaction.editReply({
                content: `❌ ${error.message}`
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