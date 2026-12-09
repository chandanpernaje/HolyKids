import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import handler from './api/send-email.js';

function copyIndexTo404Plugin() {
  return {
    name: 'copy-index-to-404',
    closeBundle() {
      try {
        const distDir = path.resolve(process.cwd(), 'dist');
        const indexPath = path.join(distDir, 'index.html');
        const notFoundPath = path.join(distDir, '404.html');
        if (fs.existsSync(indexPath)) {
          fs.copyFileSync(indexPath, notFoundPath);
          console.log('✓ Successfully created dist/404.html from index.html');
        }
      } catch (e) {
        console.warn('Could not copy index.html to 404.html:', e);
      }
    }
  };
}

function cpanelConfigPlugin() {
  return {
    name: 'cpanel-mail-config',
    apply: 'build',
    closeBundle() {
      try {
        const envPath = path.resolve(process.cwd(), '.env');
        const parsed = fs.existsSync(envPath) ? dotenv.parse(fs.readFileSync(envPath)) : {};
        const pick = (k, def = '') => process.env[k] || parsed[k] || def;

        const keys = {
          ADMIN_EMAIL: pick('ADMIN_EMAIL', 'theholykidspublication@gmail.com'),
          ADMIN_NAME: pick('ADMIN_NAME', 'Holy Kids Publication'),
          GMAIL_USER: pick('GMAIL_USER', pick('EMAIL_USER', 'theholykidspublication@gmail.com')),
          GMAIL_APP_PASSWORD: pick('GMAIL_APP_PASSWORD', pick('EMAIL_PASS', '')),
          SMTP_HOST: pick('SMTP_HOST', ''),
          SMTP_PORT: pick('SMTP_PORT', ''),
          SMTP_SECURE: pick('SMTP_SECURE', ''),
          SMTP_USER: pick('SMTP_USER', ''),
          SMTP_PASS: pick('SMTP_PASS', ''),
          RECAPTCHA_SECRET_KEY: pick('RECAPTCHA_SECRET_KEY', ''),
        };

        const phpStr = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
        const distApiDir = path.resolve(process.cwd(), 'dist', 'api');
        fs.mkdirSync(distApiDir, { recursive: true });
        const entries = Object.entries(keys)
          .map(([k, v]) => `  ${phpStr(k)} => ${phpStr(v)},`)
          .join('\n');
        const phpContent = `<?php\nif (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'config.php') { http_response_code(403); exit; }\nreturn [\n${entries}\n];\n`;
        fs.writeFileSync(path.join(distApiDir, 'config.php'), phpContent, 'utf8');
        console.log('✓ Generated dist/api/config.php for cPanel mailer');
      } catch (e) {
        console.warn('Could not generate dist/api/config.php:', e);
      }
    }
  };
}

function apiDevPlugin() {
  return {
    name: 'api-dev-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ? req.url.split('?')[0] : '';
        if (url === '/api/send-email' || url === '/api/contact') {
          let body = '';
          req.on('data', chunk => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              req.body = body ? JSON.parse(body) : {};
            } catch {
              req.body = {};
            }

            // Wrap res.status to return res for chaining
            const origSetHeader = res.setHeader.bind(res);
            res.setHeader = (name, value) => {
              try {
                origSetHeader(name, value);
              } catch {}
              return res;
            };
            res.status = (code) => {
              res.statusCode = code;
              return res;
            };
            res.json = (data) => {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(JSON.stringify(data));
              return res;
            };
            try {
              await handler(req, res);
            } catch (err) {
              if (!res.headersSent) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: false, error: err.message }));
              }
            }
          });
          return;
        }
        next();
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDevPlugin(), copyIndexTo404Plugin(), cpanelConfigPlugin()]
});
