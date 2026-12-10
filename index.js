const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
} = require('discord.js');

const configPath = path.join(__dirname, 'config.json');

function loadConfig() {
  const raw = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(raw);
}

const initialConfig = loadConfig();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// Define "/rating howfemboy <user>"
// Integration types: 0 = GUILD_INSTALL, 1 = USER_INSTALL
// Contexts: 0 = GUILD, 1 = BOT_DM, 2 = PRIVATE_CHANNEL (DMs & Group DMs)
const commands = [
  {
    ...new SlashCommandBuilder()
      .setName('rating')
      .setDescription('Fun rating commands')
      .addSubcommand((subcommand) =>
        subcommand
          .setName('howfemboy')
          .setDescription('Check how much of a femboy someone is')
          .addUserOption((option) =>
            option
              .setName('user')
              .setDescription('The user to rate')
              .setRequired(true)
          )
      )
      .addSubcommand((subcommand) =>
        subcommand
          .setName('howtsundere')
          .setDescription('Check how much of a tsundere someone is')
          .addUserOption((option) =>
            option
              .setName('user')
              .setDescription('The user to rate')
              .setRequired(true)
          )
      )
      .toJSON(),
    integration_types: [0, 1],
    contexts: [0, 1, 2],
  },
];


// Register slash commands globally on startup
const rest = new REST({ version: '10' }).setToken(initialConfig.token);

async function registerCommands() {
  try {
    console.log('Registering slash commands...');
    await rest.put(Routes.applicationCommands(initialConfig.clientId), {
      body: commands,
    });
    console.log('Slash commands registered successfully.');
  } catch (error) {
    console.error('Failed to register commands:', error);
  }
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'rating') {
    const targetUser = interaction.options.getUser('user');
    const config = loadConfig();

    const defaultMin = config.defaultMin ?? 0;
    const defaultMax = config.defaultMax ?? 100;
    const userOverride = config.overrides?.[targetUser.id];

    const min = userOverride?.min ?? defaultMin;
    const max = userOverride?.max ?? defaultMax;

    // Generate random float between min and max with 2 decimal places
    const randomValue = Math.random() * (max - min) + min;
    const formattedNum = randomValue.toFixed(2);

    await interaction.reply(`${targetUser} is **${formattedNum}%** a ${interaction.options.getSubcommand().slice(3)}.`);
  }
});

(async () => {
  await registerCommands();
  await client.login(initialConfig.token);
})();
