
import {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    MessageFlags,
    EmbedBuilder
} from 'discord.js';

import { InteractionHelper } from '../../utils/interactionHelper.js';

export default {
    data: new SlashCommandBuilder()
        .setName('embed')
        .setDescription('Create and send a custom embed.')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)

        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Channel to send the embed')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('title')
                .setDescription('Embed title')
                .setMaxLength(256)
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('description')
                .setDescription('Embed description')
                .setMaxLength(4000)
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('color')
                .setDescription('Hex color, example: #5865F2')
                .setRequired(false)
        )
        .addStringOption(option =>
            option.setName('footer')
                .setDescription('Embed footer text')
                .setMaxLength(2048)
                .setRequired(false)
        )
        .addStringOption(option =>
            option.setName('image')
                .setDescription('Image URL (optional)')
                .setRequired(false)
        )
        .addStringOption(option =>
            option.setName('thumbnail')
                .setDescription('Thumbnail URL (optional)')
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
            if (!interaction.memberPermissions?.has(
                PermissionFlagsBits.ManageMessages
            )) {
                return await InteractionHelper.safeEditReply(
                    interaction,
                    { content: 'You need Manage Messages permission!' }
                );
            }

            const channel = interaction.options.getChannel('channel');
            const title = interaction.options.getString('title');
            const description = interaction.options.getString('description');
            const colorInput = interaction.options.getString('color') || '#5865F2';
            const footer = interaction.options.getString('footer');
            const image = interaction.options.getString('image');
            const thumbnail = interaction.options.getString('thumbnail');

            if (!/^#[0-9A-Fa-f]{6}$/.test(colorInput)) {
                return await InteractionHelper.safeEditReply(
                    interaction,
                    { content: 'Invalid color! Use a hex color like #5865F2.' }
                );
            }

            const validUrl = url => {
                if (!url) return true;
                try {
                    const parsed = new URL(url);
                    return ['http:', 'https:'].includes(parsed.protocol);
                } catch {
                    return false;
                }
            };

            if (!validUrl(image) || !validUrl(thumbnail)) {
                return await InteractionHelper.safeEditReply(
                    interaction,
                    { content: 'Image and thumbnail must be valid HTTP or HTTPS URLs.' }
                );
            }

            const embed = new EmbedBuilder()
                .setColor(colorInput)
                .setTitle(title)
                .setDescription(description)
                .setTimestamp();

            if (footer) embed.setFooter({ text: footer });
            if (image) embed.setImage(image);
            if (thumbnail) embed.setThumbnail(thumbnail);

            await channel.send({
                embeds: [embed],
                allowedMentions: { parse: [] }
            });

            await InteractionHelper.safeEditReply(
                interaction,
                { content: `Embed successfully sent to ${channel}!` }
            );

        } catch (error) {
            console.error('Embed command error:', error);

            await InteractionHelper.safeEditReply(
                interaction,
                { content: 'Could not send embed. Check bot permissions.' }
            );
        }
    }
};

