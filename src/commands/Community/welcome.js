
import {
  SlashCommandBuilder,
  PermissionFlagsBits
} from 'discord.js';

import {
  getGuildConfig,
  setGuildConfig
} from '../../services/config/guildConfig.js';

import InteractionHelper from '../../utils/interactionHelper.js';

export default {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Manage the welcome system')

    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Set up the welcome channel')
        .addChannelOption(option =>
          option
            .setName('channel')
            .setDescription('Choose the welcome channel')
            .setRequired(true)
        )
    )

    .addSubcommand(subcommand =>
      subcommand
        .setName('disable')
        .setDescription('Disable the welcome system')
    ),

  async execute(interaction, client) {
    if (
      !interaction.memberPermissions.has(
        PermissionFlagsBits.ManageGuild
      )
    ) {
      return interaction.reply({
        content: '❌ You need Manage Server permission.',
        ephemeral: true
      });
    }

    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'setup') {
      const channel = interaction.options.getChannel('channel');

      if (!channel.isTextBased()) {
        return interaction.reply({
          content: '❌ Please select a text channel.',
          ephemeral: true
        });
      }

      const config = await getGuildConfig(client, interaction.guildId);

      await setGuildConfig(client, interaction.guildId, {
        ...config,
        welcomeChannelId: channel.id,
        welcomeEnabled: true
      });

      return interaction.reply({
        content: `✅ Welcome system enabled!\n\n📢 Channel: ${channel}\n🏠 Server: **OrynMc Server**`,
        ephemeral: true
      });
    }

    if (subcommand === 'disable') {
      const config = await getGuildConfig(client, interaction.guildId);

      await setGuildConfig(client, interaction.guildId, {
        ...config,
        welcomeEnabled: false
      });

      return interaction.reply({
        content: '✅ Welcome system disabled.',
        ephemeral: true
      });
    }
  }
};

