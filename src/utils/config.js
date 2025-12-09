import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONFIG_FILE = path.join(process.cwd(), 'config.json');

const DEFAULT_CONFIG = {
    discord: {
        token: process.env.DISCORD_TOKEN || '',
        clientId: process.env.CLIENT_ID || '',
        guildId: process.env.GUILD_ID || ''
    },
    valorant: {
        region: 'na',
        language: 'en-US'
    },
    features: {
        autoShopRefresh: true,
        skinAlerts: true,
        maxAccountsPerUser: 3
    },
    server: {
        port: process.env.PORT || 3000,
        healthCheck: true
    }
};

export function loadConfig() {
    try {
        if (!fs.existsSync(CONFIG_FILE)) {
            logger.info('Config file not found, creating default config...');
            saveConfig(DEFAULT_CONFIG);
            return DEFAULT_CONFIG;
        }
        
        const data = fs.readFileSync(CONFIG_FILE, 'utf8');
        const config = JSON.parse(data);
        
        // Merge with defaults to ensure all properties exist
        return mergeDeep(DEFAULT_CONFIG, config);
    } catch (error) {
        logger.error('Error loading config:', error);
        logger.info('Using default configuration...');
        return DEFAULT_CONFIG;
    }
}

export function saveConfig(config) {
    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
        logger.info('Configuration saved successfully');
        return true;
    } catch (error) {
        logger.error('Error saving config:', error);
        return false;
    }
}

export function updateConfig(updates) {
    try {
        const config = loadConfig();
        const updatedConfig = mergeDeep(config, updates);
        saveConfig(updatedConfig);
        return updatedConfig;
    } catch (error) {
        logger.error('Error updating config:', error);
        return null;
    }
}

export function getConfigValue(path) {
    try {
        const config = loadConfig();
        return getNestedValue(config, path);
    } catch (error) {
        logger.error(`Error getting config value for path '${path}':`, error);
        return null;
    }
}

export function setConfigValue(path, value) {
    try {
        const config = loadConfig();
        setNestedValue(config, path, value);
        saveConfig(config);
        return true;
    } catch (error) {
        logger.error(`Error setting config value for path '${path}':`, error);
        return false;
    }
}

function mergeDeep(target, source) {
    const output = { ...target };
    
    if (isObject(target) && isObject(source)) {
        Object.keys(source).forEach(key => {
            if (isObject(source[key])) {
                if (!(key in target)) {
                    output[key] = source[key];
                } else {
                    output[key] = mergeDeep(target[key], source[key]);
                }
            } else {
                output[key] = source[key];
            }
        });
    }
    
    return output;
}

function isObject(item) {
    return item && typeof item === 'object' && !Array.isArray(item);
}

function getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
}

function setNestedValue(obj, path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((current, key) => {
        if (!(key in current) || !isObject(current[key])) {
            current[key] = {};
        }
        return current[key];
    }, obj);
    
    target[lastKey] = value;
}