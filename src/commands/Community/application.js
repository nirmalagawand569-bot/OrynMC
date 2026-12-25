
import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from 'discord.js';

const getKey = (guildId) => `guild:${guildId}:staffApplications`;

async function getApplications(client, guildId) {
  return (await client.db.get(getKey(guildId))) || [];
}

async function saveApplications(client, guildId, applications) {
  await client.db.set(getKey(guildId), applications);
}

export default {
  data: new SlashCommandBuilder()
    .setName('application')
    .setDescription('Staff application system')

    .addSubcommand(sub =>
      sub.setName('setup')
        .setDescription('Set application review channel')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Application review channel')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('apply')
        .setDescription('Apply for staff')
        .addStringOption(option =>
          option.setName('position')
            .setDescription('Staff position')
            .setRequired(true)
            .addChoices(
              { name: 'Moderator', value: 'Moderator' },
              { name: 'Admin', value: 'Admin' },
              { name: 'Helper', value: 'Helper' }
            )
        )
        .addStringOption(option =>
          option.setName('age')
            .setDescription('Your age')
            .setRequired(true)
            .setMaxLength(10)
        )
        .addStringOption(option =>
          option.setName('experience')
            .setDescription('Previous staff experience')
            .setRequired(true)
            .setMaxLength(500)
        )
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('Why should we select you?')
            .setRequired(true)
            .setMaxLength(1000)
        )
        .addStringOption(option =>
          option.setName('activity')
            .setDescription('How active can you be?')
            .setRequired(true)
            .setMaxLength(300)
        )
    )

    .addSubcommand(sub =>
      sub.setName('accept')
        .setDescription('Accept an application')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('Application ID')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('deny')
        .setDescription('Reject an application')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('Application ID')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete an application')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('Application ID')
            .setRequired(true)
        )
    )


import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} from 'discord.js';

const getKey = (guildId) => `guild:${guildId}:staffApplications`;

async function getApplications(client, guildId) {
  return (await client.db.get(getKey(guildId))) || [];
}

async function saveApplications(client, guildId, applications) {
  await client.db.set(getKey(guildId), applications);
}

export default {
  data: new SlashCommandBuilder()
    .setName('application')
    .setDescription('Staff application system')

    .addSubcommand(sub =>
      sub.setName('setup')
        .setDescription('Set application review channel')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Application review channel')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('apply')
        .setDescription('Apply for staff')
        .addStringOption(option =>
          option.setName('position')
            .setDescription('Staff position')
            .setRequired(true)
            .addChoices(
              { name: 'Moderator', value: 'Moderator' },
              { name: 'Admin', value: 'Admin' },
              { name: 'Helper', value: 'Helper' }
            )
        )
        .addStringOption(option =>
          option.setName('age')
            .setDescription('Your age')
            .setRequired(true)
            .setMaxLength(10)
        )
        .addStringOption(option =>
          option.setName('experience')
            .setDescription('Previous staff experience')
            .setRequired(true)
            .setMaxLength(500)
        )
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('Why should we select you?')
            .setRequired(true)
            .setMaxLength(1000)
        )
        .addStringOption(option =>
          option.setName('activity')
            .setDescription('How active can you be?')
            .setRequired(true)
            .setMaxLength(300)
        )
    )

    .addSubcommand(sub =>
      sub.setName('accept')
        .setDescription('Accept an application')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('Application ID')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('deny')
        .setDescription('Reject an application')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('Application ID')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('delete')
        .setDescription('Delete an application')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('Application ID')
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('View applications')
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;

    if (!guildId) {
      return interaction.reply({
        content: '❌ Use this command inside a server.',
        ephemeral: true
      });
    }

    const isStaff = interaction.memberPermissions?.has(
      PermissionFlagsBits.ManageGuild
    );

    if (sub !== 'apply' && !isStaff) {
      return interaction.reply({
        content: '❌ You need Manage Server permission.',
        ephemeral: true
      });
    }

    let applications = await getApplications(client, guildId);

    // SETUP
    if (sub === 'setup') {
      const channel = interaction.options.getChannel('channel');

      if (!channel.isTextBased() || !channel.send) {
        return interaction.reply({
          content: '❌ Select a text channel.',
          ephemeral: true
        });
      }

      await client.db.set(
        `guild:${guildId}:applicationChannel`,
        channel.id
      );

      return interaction.reply({
        content: `✅ Application review channel set to ${channel}.`,
        ephemeral: true
      });
    }

    // APPLY
    if (sub === 'apply') {
      const channelId = await client.db.get(
        `guild:${guildId}:applicationChannel`
      );

      if (!channelId) {
        return interaction.reply({
          content: '❌ Applications are not set up yet.',
          ephemeral: true
        });
      }

      const channel = await interaction.guild.channels
        .fetch(channelId)
        .catch(() => null);

      if (!channel?.isTextBased()) {
        return interaction.reply({
          content: '❌ Application channel not found.',
          ephemeral: true
        });
      }

      if (applications.some(app => app.userId === interaction.user.id && app.status === 'Pending')) {
        return interaction.reply({
          content: '❌ You already have a pending application.',
          ephemeral: true
        });
      }

      const id = Date.now().toString(36).toUpperCase();

      const application = {
        id,
        userId: interaction.user.id,
        username: interaction.user.tag,
        position: interaction.options.getString('position'),
        age: interaction.options.getString('age'),
        experience: interaction.options.getString('experience'),
        reason: interaction.options.getString('reason'),
        activity: interaction.options.getString('activity'),
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('📋 New Staff Application')
        .setDescription(`**Applicant:** ${interaction.user}\n**Application ID:** \`${id}\``)
        .addFields(
          { name: '🎖️ Position', value: application.position, inline: true },
          { name: '🎂 Age', value: application.age, inline: true },
          { name: '🛠️ Experience', value: application.experience },
          { name: '❓ Why should we select you?', value: application.reason },
          { name: '⏰ Activity', value: application.activity }
        )
        .setThumbnail(interaction.user.displayAvatarURL())
        .setFooter({ text: 'OrynMc Server • Staff Applications' })
        .setTimestamp();

      try {
        const message = await channel.send({ embeds: [embed] });
        application.messageId = message.id;
        application.channelId = channel.id;

        applications.push(application);
        await saveApplications(client, guildId, applications);

        return interaction.reply({
          content: `✅ Your application was submitted!\nApplication ID: \`${id}\``,
          ephemeral: true
        });
      } catch (error) {
        console.error('Application submission error:', error);
        return interaction.reply({
          content: '❌ Could not submit your application. Check the bot channel permissions.',
          ephemeral: true
        });
      }
    }

    // ACCEPT / DENY / DELETE
    if (['accept', 'deny', 'delete'].includes(sub)) {
      const id = interaction.options.getString('id');
      const app = applications.find(item => item.id === id);

      if (!app) {
        return interaction.reply({
          content: '❌ Application ID not found.',
          ephemeral: true
        });
      }

      if (sub === 'delete') {
        applications = applications.filter(item => item.id !== id);
        await saveApplications(client, guildId, applications);

        return interaction.reply({
          content: `🗑️ Application \`${id}\` deleted.`,
          ephemeral: true
        });
      }

      if (app.status !== 'Pending') {
        return interaction.reply({
          content: `❌ This application is already ${app.status}.`,
          ephemeral: true
        });
      }

      app.status = sub === 'accept' ? 'Accepted' : 'Denied';
      app.reviewedBy = interaction.user.id;

      await saveApplications(client, guildId, applications);

      const channel = await interaction.guild.channels
        .fetch(app.channelId)
        .catch(() => null);

      if (channel?.isTextBased()) {
        const message = await channel.messages
          .fetch(app.messageId)
          .catch(() => null);

        if (message) {
          const embed = EmbedBuilder.from(message.embeds[0])
            .setColor(sub === 'accept' ? '#57F287' : '#ED4245')
            .addFields({
              name: '📌 Application Status',
              value: `${app.status} by ${interaction.user}`
            });

          await message.edit({ embeds: [embed] });
        }
      }

      return interaction.reply({
        content: `✅ Application \`${id}\` ${app.status}.`,
        ephemeral: true
      });
    }

    // LIST
    if (sub === 'list') {
      if (!applications.length) {
        return interaction.reply({
          content: '📭 No applications found.',
          ephemeral: true
        });
      }

      const description = applications.slice(-15).reverse().map(app =>
        `**ID:** \`${app.id}\` • **${app.position}**\nApplicant: <@${app.userId}> • Status: **${app.status}**`
      ).join('\n\n');

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('📋 Staff Applications')
        .setDescription(description)
        .setFooter({ text: 'OrynMc Server' });

      return interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }
  }
};
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('View applications')
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guildId;

    if (!guildId) {
      return interaction.reply({
        content: '❌ Use this command inside a server.',
        ephemeral: true
      });
    }

    const isStaff = interaction.memberPermissions?.has(
      PermissionFlagsBits.ManageGuild
    );

    if (sub !== 'apply' && !isStaff) {
      return interaction.reply({
        content: '❌ You need Manage Server permission.',
        ephemeral: true
      });
    }

    let applications = await getApplications(client, guildId);

    // SETUP
    if (sub === 'setup') {
      const channel = interaction.options.getChannel('channel');

      if (!channel.isTextBased() || !channel.send) {
        return interaction.reply({
          content: '❌ Select a text channel.',
          ephemeral: true
        });
      }

      await client.db.set(
        `guild:${guildId}:applicationChannel`,
        channel.id
      );

      return interaction.reply({
        content: `✅ Application review channel set to ${channel}.`,
        ephemeral: true
      });
    }

    // APPLY
    if (sub === 'apply') {
      const channelId = await client.db.get(
        `guild:${guildId}:applicationChannel`
      );

      if (!channelId) {
        return interaction.reply({
          content: '❌ Applications are not set up yet.',
          ephemeral: true
        });
      }

      const channel = await interaction.guild.channels
        .fetch(channelId)
        .catch(() => null);

      if (!channel?.isTextBased()) {
        return interaction.reply({
          content: '❌ Application channel not found.',
          ephemeral: true
        });
      }

      if (applications.some(app => app.userId === interaction.user.id && app.status === 'Pending')) {
        return interaction.reply({
          content: '❌ You already have a pending application.',
          ephemeral: true
        });
      }

      const id = Date.now().toString(36).toUpperCase();

      const application = {
        id,
        userId: interaction.user.id,
        username: interaction.user.tag,
        position: interaction.options.getString('position'),
        age: interaction.options.getString('age'),
        experience: interaction.options.getString('experience'),
        reason: interaction.options.getString('reason'),
        activity: interaction.options.getString('activity'),
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('📋 New Staff Application')
        .setDescription(`**Applicant:** ${interaction.user}\n**Application ID:** \`${id}\``)
        .addFields(
          { name: '🎖️ Position', value: application.position, inline: true },
          { name: '🎂 Age', value: application.age, inline: true },
          { name: '🛠️ Experience', value: application.experience },
          { name: '❓ Why should we select you?', value: application.reason },
          { name: '⏰ Activity', value: application.activity }
        )
        .setThumbnail(interaction.user.displayAvatarURL())
        .setFooter({ text: 'OrynMc Server • Staff Applications' })

