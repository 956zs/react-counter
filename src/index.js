'use strict';

require('dotenv').config({ quiet: true });

const {
  AttachmentBuilder,
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
  ReactionType,
} = require('discord.js');
const { COMMAND_NAME } = require('./command');

const TOKEN = process.env.DISCORD_TOKEN;
const REACTION_BATCH_SIZE = 3;
const REACTION_BATCH_DELAY_MS = 250;
const REACTION_PAGE_DELAY_MS = 100;

if (!TOKEN) {
  console.error('Missing DISCORD_TOKEN in .env');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Bot ready as ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isMessageContextMenuCommand()) return;
  if (interaction.commandName !== COMMAND_NAME) return;

  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const exportPayload = await buildReactionExport(interaction.targetMessage);
    await interaction.editReply(exportPayload);
  } catch (error) {
    console.error('Failed to build reaction summary:', error);

    const content = '整理 reaction 名單時發生錯誤，請確認 bot 有這個頻道的檢視與讀取訊息紀錄權限。';

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(content).catch(() => {});
      return;
    }

    await interaction.reply({ content, flags: MessageFlags.Ephemeral }).catch(() => {});
  }
});

async function buildReactionExport(message) {
  const refreshedMessage = await message.fetch();
  const reactions = [...refreshedMessage.reactions.cache.values()].sort(
    (left, right) => (right.count ?? 0) - (left.count ?? 0),
  );
  const text = await buildReactionText(refreshedMessage, reactions);
  const fileName = buildExportFileName(refreshedMessage.id);

  return {
    content:
      reactions.length === 0
        ? '已產生 txt 檔，這則訊息目前沒有任何 reaction。'
        : `已產生 txt 檔，共整理 ${reactions.length} 種 reaction 的使用者名稱。`,
    files: [new AttachmentBuilder(Buffer.from(text, 'utf8'), { name: fileName })],
  };
}

async function buildReactionText(message, reactions) {
  const lines = [];

  if (reactions.length === 0) {
    lines.push('(沒有 reaction)');
    return lines.join('\n');
  }

  let processedReactions = 0;

  for (const reactionBatch of chunkArray(reactions, REACTION_BATCH_SIZE)) {
    for (const reaction of reactionBatch) {
      lines.push(await buildReactionSection(reaction));
      lines.push('');
      processedReactions += 1;
    }

    if (processedReactions < reactions.length && REACTION_BATCH_DELAY_MS > 0) {
      await sleep(REACTION_BATCH_DELAY_MS);
    }
  }

  return lines.join('\n').trimEnd();
}

async function buildReactionSection(reaction) {
  const uniqueUsers = new Map();
  const normalCount = reaction.countDetails?.normal ?? reaction.count ?? 0;
  const superCount = reaction.countDetails?.burst ?? 0;

  if (normalCount > 0) {
    const normalUsers = await fetchAllReactionUsers(reaction, ReactionType.Normal);
    for (const user of normalUsers) {
      uniqueUsers.set(user.id, user);
    }
  }

  if (superCount > 0) {
    const superUsers = await fetchAllReactionUsers(reaction, ReactionType.Super);
    for (const user of superUsers) {
      uniqueUsers.set(user.id, user);
    }
  }

  const users = [...uniqueUsers.values()].sort((left, right) =>
    formatUsername(left).localeCompare(formatUsername(right), 'zh-Hant'),
  );

  const lines = [
    `[${formatReactionLabel(reaction)}]`,
    `總反應者數：${users.length}`,
  ];

  if (users.length === 0) {
    lines.push('(抓不到使用者名稱)');
    return lines.join('\n');
  }

  lines.push(...users.map(formatUserLine));

  return lines.join('\n');
}

async function fetchAllReactionUsers(reaction, type) {
  const users = [];
  let after;

  while (true) {
    const batch = await reaction.users.fetch({ type, limit: 100, after });

    if (batch.size === 0) {
      break;
    }

    users.push(...batch.values());
    after = batch.lastKey();

    if (batch.size < 100) {
      break;
    }

    if (REACTION_PAGE_DELAY_MS > 0) {
      await sleep(REACTION_PAGE_DELAY_MS);
    }
  }

  return users;
}

function formatUsername(user) {
  return sanitizeTextLine(user.username ?? user.globalName ?? user.id);
}

function formatUserLine(user) {
  return `${formatUsername(user)} <@${user.id}>`;
}

function formatReactionLabel(reaction) {
  return sanitizeTextLine(reaction.emoji.name ?? reaction.emoji.identifier ?? reaction.emoji.toString());
}

function sanitizeTextLine(value) {
  const normalizedValue = `${value ?? ''}`.replace(/\r?\n/g, ' ').trim();
  return normalizedValue || '(unknown)';
}

function chunkArray(items, chunkSize) {
  const chunks = [];

  for (let index = 0; index < items.length; index += chunkSize) {
    chunks.push(items.slice(index, index + chunkSize));
  }

  return chunks;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildExportFileName(messageId) {
  return `reaction-users-${messageId}.txt`;
}

client.login(TOKEN);
