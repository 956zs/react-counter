'use strict';

const {
  ApplicationCommandType,
  ContextMenuCommandBuilder,
  InteractionContextType,
} = require('discord.js');

const DEFAULT_COMMAND_NAME = '統計反應';

const COMMAND_NAME = process.env.DISCORD_COMMAND_NAME?.trim() || DEFAULT_COMMAND_NAME;

const commandData = new ContextMenuCommandBuilder()
  .setName(COMMAND_NAME)
  .setType(ApplicationCommandType.Message)
  .setContexts(InteractionContextType.Guild);

module.exports = {
  COMMAND_NAME,
  commandData,
};

