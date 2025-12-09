import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SESSIONS_FILE = path.join(process.cwd(), 'data', 'sessions.json');

export function getUserSession(userId) {
    try {
        const sessions = loadSessions();
        return sessions[userId] || null;
    } catch (error) {
        logger.error('Error getting user session:', error);
        return null;
    }
}

export function setUserSession(userId, sessionData) {
    try {
        const sessions = loadSessions();
        sessions[userId] = sessionData;
        saveSessions(sessions);
        return true;
    } catch (error) {
        logger.error('Error setting user session:', error);
        return false;
    }
}

export function deleteUserSession(userId) {
    try {
        const sessions = loadSessions();
        delete sessions[userId];
        saveSessions(sessions);
        return true;
    } catch (error) {
        logger.error('Error deleting user session:', error);
        return false;
    }
}

export function getAllSessions() {
    try {
        return loadSessions();
    } catch (error) {
        logger.error('Error getting all sessions:', error);
        return {};
    }
}

export function clearExpiredSessions() {
    try {
        const sessions = loadSessions();
        const now = Date.now();
        const expiredThreshold = 24 * 60 * 60 * 1000; // 24 hours
        
        let clearedCount = 0;
        
        for (const [userId, session] of Object.entries(sessions)) {
            if (now - session.loginTime > expiredThreshold) {
                delete sessions[userId];
                clearedCount++;
            }
        }
        
        if (clearedCount > 0) {
            saveSessions(sessions);
            logger.info(`Cleared ${clearedCount} expired sessions`);
        }
        
        return clearedCount;
    } catch (error) {
        logger.error('Error clearing expired sessions:', error);
        return 0;
    }
}

async function ensureDataDir() {
    const dataDir = path.dirname(SESSIONS_FILE);
    try {
        await fs.access(dataDir);
    } catch {
        await fs.mkdir(dataDir, { recursive: true });
    }
}

function loadSessions() {
    try {
        if (!fs.existsSync(SESSIONS_FILE)) {
            return {};
        }
        
        const data = fs.readFileSync(SESSIONS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        logger.error('Error loading sessions:', error);
        return {};
    }
}

function saveSessions(sessions) {
    try {
        ensureDataDir();
        fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
        return true;
    } catch (error) {
        logger.error('Error saving sessions:', error);
        return false;
    }
}