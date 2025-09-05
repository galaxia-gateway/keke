const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require("discord.js")
const { createClient } = require("@supabase/supabase-js")

// Initialize Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY)

// Initialize Discord client
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
})

// Commands
const commands = [
  new SlashCommandBuilder().setName("stats").setDescription("Get your dashboard stats"),

  new SlashCommandBuilder().setName("executions").setDescription("Get your recent script executions"),

  new SlashCommandBuilder().setName("games").setDescription("List available games"),
]

// Register commands
const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN)

async function registerCommands() {
  try {
    console.log("Started refreshing application (/) commands.")

    await rest.put(Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_GUILD_ID), {
      body: commands,
    })

    console.log("Successfully reloaded application (/) commands.")
  } catch (error) {
    console.error(error)
  }
}

// Bot ready event
client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}!`)
  registerCommands()
})

// Handle slash commands
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return

  const { commandName } = interaction

  try {
    switch (commandName) {
      case "stats":
        await handleStatsCommand(interaction)
        break
      case "executions":
        await handleExecutionsCommand(interaction)
        break
      case "games":
        await handleGamesCommand(interaction)
        break
    }
  } catch (error) {
    console.error("Error handling command:", error)
    await interaction.reply({ content: "An error occurred while processing your command.", ephemeral: true })
  }
})

async function handleStatsCommand(interaction) {
  const userId = interaction.user.id

  // Get user profile from database
  const { data: profile } = await supabase.from("profiles").select("*").eq("discord_id", userId).single()

  if (!profile) {
    await interaction.reply({ content: "You need to link your account first!", ephemeral: true })
    return
  }

  // Get execution count
  const { count } = await supabase.from("execution_history").select("*", { count: "exact" }).eq("user_id", profile.id)

  await interaction.reply({
    content: `📊 **Your Stats**\n🎮 Executions: ${count || 0}\n⭐ Status: ${profile.subscription_tier || "Free"}`,
    ephemeral: true,
  })
}

async function handleExecutionsCommand(interaction) {
  const userId = interaction.user.id

  const { data: profile } = await supabase.from("profiles").select("*").eq("discord_id", userId).single()

  if (!profile) {
    await interaction.reply({ content: "You need to link your account first!", ephemeral: true })
    return
  }

  const { data: executions } = await supabase
    .from("execution_history")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(5)

  if (!executions || executions.length === 0) {
    await interaction.reply({ content: "No recent executions found.", ephemeral: true })
    return
  }

  const executionList = executions
    .map((exec) => `• ${exec.script_name} - ${new Date(exec.created_at).toLocaleDateString()}`)
    .join("\n")

  await interaction.reply({
    content: `📜 **Recent Executions**\n${executionList}`,
    ephemeral: true,
  })
}

async function handleGamesCommand(interaction) {
  const { data: games } = await supabase.from("games").select("name, description").eq("is_active", true).limit(10)

  if (!games || games.length === 0) {
    await interaction.reply({ content: "No games available.", ephemeral: true })
    return
  }

  const gameList = games.map((game) => `🎮 **${game.name}**\n   ${game.description}`).join("\n\n")

  await interaction.reply({
    content: `**Available Games**\n\n${gameList}`,
    ephemeral: true,
  })
}

// Login to Discord
client.login(process.env.DISCORD_BOT_TOKEN)
