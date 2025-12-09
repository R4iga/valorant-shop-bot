import { createWriteStream } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const logLevels = {
    ERROR: 0,
    WARN: 1,
    INFO: 2,
    DEBUG: 3
};

class Logger {
    constructor() {
        this.level = process.env.LOG_LEVEL || 'INFO';
        this.logFile = join(process.cwd(), 'bot.log');
        this.stream = null;
        
        this.init();
    }

    init() {
        try {
            this.stream = createWriteStream(this.logFile, { flags: 'a' });
        } catch (error) {
            console.error('Failed to initialize log file:', error);
        }
    }

    shouldLog(level) {
        return logLevels[level] <= logLevels[this.level];
    }

    formatMessage(level, message, ...args) {
        const timestamp = new Date().toISOString();
        const formattedArgs = args.length > 0 ? ' ' + args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
        ).join(' ') : '';
        
        return `[${timestamp}] [${level}] ${message}${formattedArgs}`;
    }

    write(level, message, ...args) {
        if (!this.shouldLog(level)) return;

        const formattedMessage = this.formatMessage(level, message, ...args);
        
        // Console output
        console.log(formattedMessage);
        
        // File output
        if (this.stream) {
            this.stream.write(formattedMessage + '\n');
        }
    }

    error(message, ...args) {
        this.write('ERROR', message, ...args);
    }

    warn(message, ...args) {
        this.write('WARN', message, ...args);
    }

    info(message, ...args) {
        this.write('INFO', message, ...args);
    }

    debug(message, ...args) {
        this.write('DEBUG', message, ...args);
    }

    close() {
        if (this.stream) {
            this.stream.end();
        }
    }
}

export const logger = new Logger();

// Handle process exit
process.on('SIGINT', () => {
    logger.close();
    process.exit(0);
});

process.on('SIGTERM', () => {
    logger.close();
    process.exit(0);
});