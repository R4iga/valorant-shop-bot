import axios from 'axios';
import { EmbedBuilder } from 'discord.js';
import { logger } from '../utils/logger.js';
import pkg from 'unofficial-valorant-api';
const { ValorantAPI: UnofficialAPI } = pkg;

export class ValorantAPI {
    constructor() {
        this.api = new UnofficialAPI();
        this.skins = new Map();
        this.bundles = new Map();
    }

    async initialize() {
        try {
            logger.info('Initializing Valorant API...');
            
            // Load skin data
            await this.loadSkins();
            await this.loadBundles();
            
            logger.info(`Loaded ${this.skins.size} skins and ${this.bundles.size} bundles`);
        } catch (error) {
            logger.error('Failed to initialize Valorant API:', error);
            throw error;
        }
    }

    async loadSkins() {
        try {
            const response = await axios.get('https://valorant-api.com/v1/weapons/skins');
            const skins = response.data.data;
            
            skins.forEach(skin => {
                this.skins.set(skin.uuid, {
                    uuid: skin.uuid,
                    displayName: skin.displayName,
                    displayIcon: skin.displayIcon,
                    levels: skin.levels,
                    themeUuid: skin.themeUuid,
                    contentTierUuid: skin.contentTierUuid
                });
            });
        } catch (error) {
            logger.error('Failed to load skins:', error);
            throw error;
        }
    }

    async loadBundles() {
        try {
            const response = await axios.get('https://valorant-api.com/v1/bundles');
            const bundles = response.data.data;
            
            bundles.forEach(bundle => {
                this.bundles.set(bundle.uuid, {
                    uuid: bundle.uuid,
                    displayName: bundle.displayName,
                    displayIcon: bundle.displayIcon,
                    displayIcon2: bundle.displayIcon2,
                    price: bundle.price,
                    items: bundle.items
                });
            });
        } catch (error) {
            logger.error('Failed to load bundles:', error);
            throw error;
        }
    }

    async authenticate(username, password) {
        try {
            // Use unofficial-valorant-api for authentication
            const auth = await this.api.login(username, password);
            
            return {
                accessToken: auth.auth.accessToken,
                entitlementsToken: auth.auth.entitlementsToken,
                puuid: auth.auth.puuid,
                region: auth.region || 'na'
            };
        } catch (error) {
            logger.error('Authentication failed:', error);
            
            if (error.message.includes('401')) {
                throw new Error('Invalid username or password');
            } else if (error.message.includes('429')) {
                throw new Error('Too many login attempts. Please try again later.');
            } else {
                throw new Error('Authentication failed. Please try again.');
            }
        }
    }

    async getShop(session) {
        try {
            const shop = await this.api.getStore(session.accessToken, session.entitlementsToken, session.puuid, session.region);
            return shop;
        } catch (error) {
            logger.error('Failed to get shop:', error);
            throw new Error('Failed to fetch shop data. Please try logging in again.');
        }
    }

    async getBundles(session) {
        try {
            const bundles = await this.api.getBundles(session.accessToken, session.entitlementsToken, session.region);
            return bundles;
        } catch (error) {
            logger.error('Failed to get bundles:', error);
            throw new Error('Failed to fetch bundles. Please try again later.');
        }
    }

    async getBalance(session) {
        try {
            const balance = await this.api.getBalance(session.accessToken, session.entitlementsToken, session.puuid, session.region);
            return balance;
        } catch (error) {
            logger.error('Failed to get balance:', error);
            throw new Error('Failed to fetch balance. Please try again later.');
        }
    }

    async createShopEmbed(shopData) {
        const embed = new EmbedBuilder()
            .setTitle('🛒 Your Daily Shop')
            .setColor('#FF4654')
            .setTimestamp()
            .setFooter({ text: 'Shop refreshes every 24 hours' });

        if (shopData.SkinsPanelLayout?.SingleItemOffers) {
            const skinOffers = shopData.SkinsPanelLayout.SingleItemOffers;
            
            for (let i = 0; i < skinOffers.length; i++) {
                const skinId = skinOffers[i];
                const skin = this.skins.get(skinId);
                
                if (skin) {
                    const price = shopData.SkinsPanelLayout.SingleItemOffersPrices?.[i] || { VP: 1775, RP: 0 };
                    
                    embed.addFields({
                        name: `${i + 1}. ${skin.displayName}`,
                        value: `💎 ${price.VP} VP${price.RP > 0 ? ` | 🪙 ${price.RP} RP` : ''}`,
                        inline: true
                    });
                    
                    if (skin.displayIcon) {
                        embed.setThumbnail(skin.displayIcon);
                    }
                } else {
                    embed.addFields({
                        name: `${i + 1}. Unknown Skin`,
                        value: `Skin ID: \`${skinId}\``,
                        inline: true
                    });
                }
            }
        }

        if (shopData.BonusStore) {
            embed.addFields({
                name: '🎁 Night Market',
                value: `${shopData.BonusStore.BonusOffers?.length || 0} special offers available`,
                inline: false
            });
        }

        return embed;
    }

    async createBundlesEmbeds(bundlesData) {
        const embeds = [];
        
        if (bundlesData.FeaturedBundle) {
            const bundle = bundlesData.FeaturedBundle.Bundle;
            const bundleInfo = this.bundles.get(bundle.DataAssetID);
            
            if (bundleInfo) {
                const embed = new EmbedBuilder()
                    .setTitle('🎁 Featured Bundle')
                    .setDescription(bundleInfo.displayName)
                    .setColor('#FF4654')
                    .setTimestamp();

                if (bundleInfo.displayIcon) {
                    embed.setThumbnail(bundleInfo.displayIcon);
                }

                const price = bundleInfo.price || {};
                embed.addFields({
                    name: 'Price',
                    value: `💎 ${price.VP || 0} VP${price.RP ? ` | 🪙 ${price.RP} RP` : ''}`,
                    inline: true
                });

                embed.addFields({
                    name: 'Items',
                    value: `${bundle.Items?.length || 0} skins included`,
                    inline: true
                });

                embeds.push(embed);
            }
        }

        if (embeds.length === 0) {
            const embed = new EmbedBuilder()
                .setTitle('🎁 Bundles')
                .setDescription('No featured bundles available at the moment.')
                .setColor('#FF4654');
            
            embeds.push(embed);
        }

        return embeds;
    }

    createBalanceEmbed(balanceData) {
        const embed = new EmbedBuilder()
            .setTitle('💰 Your Balance')
            .setColor('#FF4654')
            .setTimestamp();

        if (balanceData.Balances) {
            balanceData.Balances.forEach(balance => {
                if (balance.CurrencyID === '85ad13f7-3d1b-5128-95eb-22c7b74d982d') { // VP
                    embed.addFields({
                        name: '💎 Valorant Points',
                        value: `${balance.Balance} VP`,
                        inline: true
                    });
                } else if (balance.CurrencyID === 'e59aa87c-4cbf-517a-5983-6e81511be990') { // RP
                    embed.addFields({
                        name: '🪙 Radianite Points',
                        value: `${balance.Balance} RP`,
                        inline: true
                    });
                }
            });
        }

        return embed;
    }

    getSkinByName(name) {
        const searchName = name.toLowerCase();
        for (const [uuid, skin] of this.skins) {
            if (skin.displayName.toLowerCase().includes(searchName)) {
                return skin;
            }
        }
        return null;
    }

    getSkinById(uuid) {
        return this.skins.get(uuid);
    }
}