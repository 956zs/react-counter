'use strict';

require('dotenv').config({ quiet: true });

const { REST, Routes } = require('discord.js');
const { commandData } = require('./command');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error('Missing DISCORD_TOKEN or DISCORD_CLIENT_ID in .env');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(TOKEN);
const body = [commandData.toJSON()];

async function registerCommands() {
  if (GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body });
    console.log(`Registered 1 guild command for guild ${GUILD_ID}`);
    return;
  }

  await rest.put(Routes.applicationCommands(CLIENT_ID), { body });
  console.log('Registered 1 global command');
}

registerCommands().catch((error) => {
  console.error('Failed to register commands:', error);
  process.exit(1);
});
