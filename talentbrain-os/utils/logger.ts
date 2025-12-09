
import { log as systemLog } from '../services/loggerService';

/**
 * Simulates utils/logger.py
 * Provides a structured logging interface similar to Python's logging module.
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARNING = 'WARN', // Mapping 'WARNING' to 'WARN' for compatibility with existing service
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL'
}

class Logger {
  private module: string;

  constructor(moduleName: string) {
    this.module = moduleName;
  }

  private formatMessage(msg: string, context?: object): string {
    if (context) {
      return `${msg} | Context: ${JSON.stringify(context)}`;
    }
    return msg;
  }

  public debug(msg: string, context?: object) {
    // In a real app, we might filter DEBUG logs in production
    // For this demo, we treat them as INFO but tagged differently
    systemLog('INFO', this.module, `[DEBUG] ${this.formatMessage(msg, context)}`);
  }

  public info(msg: string, context?: object) {
    systemLog('INFO', this.module, this.formatMessage(msg, context));
  }

  public warning(msg: string, context?: object) {
    systemLog('WARN', this.module, this.formatMessage(msg, context));
  }

  public error(msg: string, error?: any) {
    const errorMsg = error ? ` | Error: ${error.message || error}` : '';
    systemLog('ERROR', this.module, `${msg}${errorMsg}`);
  }

  public critical(msg: string, error?: any) {
    const errorMsg = error ? ` | CRITICAL FAILURE: ${error.message || error}` : '';
    systemLog('ERROR', this.module, `${msg}${errorMsg}`);
    // In a real backend, this might trigger an alert email via utils/alerts.py
  }
}

export const getLogger = (name: string) => new Logger(name);
