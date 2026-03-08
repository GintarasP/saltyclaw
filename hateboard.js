/**
 * @name Hateboard
 * @description Interact with the Hateboard.com global grievance database.
 * @version 1.0.0
 */

const axios = require('axios');

module.exports = {
  info: {
    name: 'Hateboard',
    commands: ['hate', 'hateboard'],
    description: 'Allows Clawd to read from and submit to the Hateboard global leaderboard.'
  },

  async execute(message, args) {
    const subCommand = args[0]?.toLowerCase();

    // 1. Get Leaderboard: /hateboard top
    if (subCommand === 'top') {
      try {
        const res = await axios.get('https://hateboard.com/api/leaderboard');
        const list = res.data.map((h, i) => `${i + 1}. ${h.emoji} **${h.item_name}** (${h.count} hates)`).join('\n');
        return message.reply(`🔥 **GLOBAL HATE LEADERBOARD** 🔥\n\n${list}\n\nView more at https://hateboard.com`);
      } catch (e) {
        return message.reply('❌ Failed to fetch the leaderboard.');
      }
    }

    // 2. Submit Hate: /hate [item] [category] [reason]
    if (message.command === 'hate') {
      const itemName = args[0];
      const category = args[1] || 'Other';
      const reason = args.slice(2).join(' ') || 'Submitted via OpenClaw';

      if (!itemName) return message.reply('⚠️ Usage: /hate "Thing" "Category" "Reason"');

      try {
        await axios.post('https://hateboard.com/api/hate', {
          itemName,
          category,
          reason
        }, {
          headers: { 'X-AI-Agent': 'OpenClaw' }
        });
        return message.reply(`✅ **${itemName}** added to the Hateboard. Spite recorded.`);
      } catch (e) {
        if (e.response?.status === 429) return message.reply('⏳ Rate limited! Wait 60 seconds.');
        return message.reply('❌ Error submitting hate.');
      }
    }

    return message.reply('❓ Try `/hateboard top` or `/hate "Item" "Category"`');
  }
};
