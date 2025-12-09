import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { logger } from '../utils/logger.js';
import { getUserSession, setUserSession, deleteUserSession } from '../utils/sessions.js';

export async function handleInteraction(interaction, userSessions, valorantAPI) {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    try {
        switch (commandName) {
            case 'login':
                await handleLogin(interaction, userSessions, valorantAPI);
                break;
            case 'shop':
                await handleShop(interaction, userSessions, valorantAPI);
                break;
            case 'bundles':
                await handleBundles(interaction, userSessions, valorantAPI);
                break;
            case 'balance':
                await handleBalance(interaction, userSessions, valorantAPI);
                break;
            case 'logout':
                await handleLogout(interaction, userSessions);
                break;
            case 'alert':
                await handleAlert(interaction, userSessions, valorantAPI);
                break;
            case 'alerts':
                await handleAlerts(interaction, userSessions);
                break;
            case 'removealert':
                await handleRemoveAlert(interaction, userSessions);
                break;
        }
    } catch (error) {
        logger.error(`Error handling ${commandName}:`, error);
        
        const errorMessage = {
            content: '❌ An error occurred while processing your command.',
            ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.editReply(errorMessage);
        } else {
            await interaction.reply(errorMessage);
        }
    }
}

async function handleLogin(interaction, userSessions, valorantAPI) {
    const username = interaction.options.getString('username');
    const password = interaction.options.getString('password');

    await interaction.deferReply({ ephemeral: true });

    try {
        const authData = await valorantAPI.authenticate(username, password);
        
        const session = {
            accessToken: authData.accessToken,
            entitlementsToken: authData.entitlementsToken,
            puuid: authData.puuid,
            region: authData.region,
            username: username,
            loginTime: Date.now()
        };

        setUserSession(interaction.user.id, session);

        const embed = new EmbedBuilder()
            .setTitle('✅ Login Successful')
            .setDescription(`Successfully logged in as **${username}**`)
            .setColor('#00ff00')
            .addFields(
                { name: 'Region', value: session.region.toUpperCase(), inline: true },
                { name: 'Session expires', value: '24 hours', inline: true }
            )
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    } catch (error) {
        logger.error('Login error:', error);
        
        const embed = new EmbedBuilder()
            .setTitle('❌ Login Failed')
            .setDescription(error.message || 'Invalid credentials or service unavailable')
            .setColor('#ff0000')
            .addFields(
                { name: 'Troubleshooting', value: '• Check your username/password\n• Ensure 2FA is properly handled\n• Try again later' }
            );

        await interaction.editReply({ embeds: [embed] });
    }
}

async function handleShop(interaction, userSessions, valorantAPI) {
    await interaction.deferReply();

    const session = getUserSession(interaction.user.id);
    
    if (!session) {
        await interaction.editReply({
            content: '❌ Please login first using `/login` command.',
            ephemeral: true
        });
        return;
    }

    try {
        const shopData = await valorantAPI.getShop(session);
        const embed = await valorantAPI.createShopEmbed(shopData);

        await interaction.editReply({ embeds: [embed] });
    } catch (error) {
        logger.error('Shop error:', error);
        
        const embed = new EmbedBuilder()
            .setTitle('❌ Shop Error')
            .setDescription(error.message || 'Failed to fetch shop data')
            .setColor('#ff0000');

        await interaction.editReply({ embeds: [embed] });
    }
}

async function handleBundles(interaction, userSessions, valorantAPI) {
    await interaction.deferReply();

    const session = getUserSession(interaction.user.id);
    
    if (!session) {
        await interaction.editReply({
            content: '❌ Please login first using `/login` command.',
            ephemeral: true
        });
        return;
    }

    try {
        const bundlesData = await valorantAPI.getBundles(session);
        const embeds = await valorantAPI.createBundlesEmbeds(bundlesData);

        await interaction.editReply({ embeds: embeds });
    } catch (error) {
        logger.error('Bundles error:', error);
        
        const embed = new EmbedBuilder()
            .setTitle('❌ Bundles Error')
            .setDescription(error.message || 'Failed to fetch bundles')
            .setColor('#ff0000');

        await interaction.editReply({ embeds: [embed] });
    }
}

async function handleBalance(interaction, userSessions, valorantAPI) {
    await interaction.deferReply({ ephemeral: true });

    const session = getUserSession(interaction.user.id);
    
    if (!session) {
        await interaction.editReply({
            content: '❌ Please login first using `/login` command.'
        });
        return;
    }

    try {
        const balanceData = await valorantAPI.getBalance(session);
        const embed = valorantAPI.createBalanceEmbed(balanceData);

        await interaction.editReply({ embeds: [embed] });
    } catch (error) {
        logger.error('Balance error:', error);
        
        const embed = new EmbedBuilder()
            .setTitle('❌ Balance Error')
            .setDescription(error.message || 'Failed to fetch balance')
            .setColor('#ff0000');

        await interaction.editReply({ embeds: [embed] });
    }
}

async function handleLogout(interaction, userSessions) {
    deleteUserSession(interaction.user.id);
    
    const embed = new EmbedBuilder()
        .setTitle('✅ Logged Out')
        .setDescription('Successfully logged out from your Riot account.')
        .setColor('#00ff00')
        .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleAlert(interaction, userSessions, valorantAPI) {
    const skinName = interaction.options.getString('skin');
    
    // Implementation for skin alerts
    await interaction.reply({
        content: `⚠️ Alert feature coming soon! You'll be notified when **${skinName}** appears in your shop.`,
        ephemeral: true
    });
}

async function handleAlerts(interaction, userSessions) {
    // Implementation for viewing alerts
    await interaction.reply({
        content: '⚠️ Alert management feature coming soon!',
        ephemeral: true
    });
}

async function handleRemoveAlert(interaction, userSessions) {
    const skinName = interaction.options.getString('skin');
    
    // Implementation for removing alerts
    await interaction.reply({
        content: `⚠️ Alert removal feature coming soon!`,
        ephemeral: true
    });
}