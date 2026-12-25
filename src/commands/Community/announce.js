
import {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    MessageFlags
} from 'discord.js';

import { getColor } from '../../config/bot.js';
import { createEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
    data: new SlashCommandBuilder()
        .setName('announcement')
        .setDescription('Send an announcement to a channel.')
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageMessages
        )
        .addChannelOption(option =>
            option
                .setName('channel')
                .setDescription('Select announcement channel')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('title')
                .setDescription('Announcement title')
                .setMaxLength(256)
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('message')
                .setDescription('Announcement message')
                .setMaxLength(4000)
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('image')
                .setDescription('Optional image URL')
                .setRequired(false)
        ),

    category: 'community',

    async execute(interaction, config, client) {
        const deferred = await InteractionHelper.safeDefer(
            interaction,
            { flags: MessageFlags.Ephemeral }
        );

        if (!deferred) return;

        try {
            if (!interaction.member.permissions.has(
                PermissionFlagsBits.ManageMessages
            )) {
                return await InteractionHelper.safeEditReply(
                    interaction,
                    { content: 'You need Manage Messages permission!' }
                );
            }

            const channel = interaction.options.getChannel('channel');
            const title = interaction.options.getString('title');
            const message = interaction.options.getString('message');
            const image = interaction.options.getString('image');

            const embed = createEmbed({
                title: title,
                description: message,
                color: getColor('info')
            });

            if (image) {
                if (!/^https?:\/\/\S+$/i.test(image)) {
                    return await InteractionHelper.safeEditReply(
                        interaction,
                        { content: 'Please provide a valid HTTP or HTTPS image URL.' }
                    );
                }

                embed.setImage(image);
            }

            embed.setFooter({
                text: `Announcement by ${interaction.user.username}`
            });

            await channel.send({
                embeds: [embed],
                allowedMentions: { parse: [] }
            });

            await InteractionHelper.safeEditReply(
                interaction,
                {
                    content: `Announcement successfully sent to ${channel}!`
                }
            );

        } catch (error) {
            console.error('Announcement error:', error);

            await InteractionHelper.safeEditReply(
                interaction,
                {
                    content: 'Could not send announcement. Check bot permissions.'
                }
            );
        }
    }
};

