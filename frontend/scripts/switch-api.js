#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'env.config.js');

const configs = {
  local: {
    CURRENT_API_URL: 'http://localhost:5000',
    description: 'Local development server'
  },
  production: {
    CURRENT_API_URL: 'https://your-backend-name.vercel.app',
    description: 'Production Vercel deployment'
  }
};

const target = process.argv[2];

if (!target || !configs[target]) {
  console.log('Usage: node switch-api.js [local|production]');
  console.log('\nAvailable configurations:');
  Object.entries(configs).forEach(([key, config]) => {
    console.log(`  ${key}: ${config.CURRENT_API_URL} (${config.description})`);
  });
  process.exit(1);
}

const config = configs[target];
const currentConfig = fs.readFileSync(configPath, 'utf8');

// Update the CURRENT_API_URL
const updatedConfig = currentConfig.replace(
  /CURRENT_API_URL: '[^']*'/,
  `CURRENT_API_URL: '${config.CURRENT_API_URL}'`
);

fs.writeFileSync(configPath, updatedConfig);

console.log(`✅ Switched to ${target} configuration:`);
console.log(`   API URL: ${config.CURRENT_API_URL}`);
console.log(`   Description: ${config.description}`);
console.log('\n⚠️  Remember to restart your frontend app for changes to take effect!');
