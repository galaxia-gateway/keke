# Discord Bot Setup

This Discord bot integrates with your dashboard to provide Discord slash commands for users.

## Features

- `/stats` - View user dashboard statistics
- `/executions` - See recent script executions  
- `/games` - List available games

## Setup Instructions

### 1. Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to "Bot" section and click "Add Bot"
4. Copy the bot token for your `.env` file
5. Under "Privileged Gateway Intents", enable:
   - Message Content Intent
   - Server Members Intent

### 2. Get Discord IDs

- **Client ID**: Found in "General Information" section of your Discord app
- **Guild ID**: Right-click your Discord server → "Copy Server ID" (requires Developer Mode)

### 3. Install Dependencies

\`\`\`bash
cd discord-bot
npm install
\`\`\`

### 4. Configure Environment

\`\`\`bash
cp .env.example .env
# Edit .env with your actual values
\`\`\`

### 5. Invite Bot to Server

Use this URL (replace CLIENT_ID with your actual client ID):
\`\`\`
https://discord.com/api/oauth2/authorize?client_id=CLIENT_ID&permissions=2048&scope=bot%20applications.commands
\`\`\`

### 6. Run the Bot

\`\`\`bash
npm start
\`\`\`

## Database Requirements

The bot expects these Supabase tables:
- `profiles` (with discord_id column)
- `execution_history` 
- `games`

Make sure to run the database migrations in your main dashboard app first.

## Troubleshooting

- Ensure bot has proper permissions in your Discord server
- Check that environment variables are correctly set
- Verify Supabase connection is working
- Bot needs "Use Slash Commands" permission in Discord
