# TigerData Pulumi MCP Server

> **Note:**
> If you are using this MCP server via an MCP client (such as Cursor), you do **not** need to run or manage the server process manually. The client will handle all communication with the MCP server for you.

This project provides a server interface for managing TigerData Cloud services using Pulumi automation.

## Quick Setup for MCP Clients (e.g., Cursor)

1. **In your main project’s `.env` file, add:**
   ```
   PULUMI_PROJECT_PATH=/absolute/path/to/your/project/infra
   ```
2. **Set the `DOTENV_PATH` environment variable in your shell profile:**
   ```sh
   export DOTENV_PATH=/absolute/path/to/your/project/.env
   ```
   > This ensures the MCP server can always find and use your project's `.env` file, no matter where the MCP server is installed or run. Setting it in your shell profile makes it available in every terminal session.
3. **Configure your MCP client (e.g., Cursor) as needed (e.g., with `mcp.json`).**

That’s it! You can now use all MCP features in your client, and the MCP server will automatically use your configuration.

---

## Advanced: Running the MCP Server Manually

If you ever need to run the MCP server as a standalone process (for development or debugging):

1. Install dependencies:
   ```sh
   cd /path/to/tigerdata-pulumi-mcp-server
   npm install
   ```
2. Start the server:
   ```sh
   npm start
   ```

---

## Initializing or Selecting a Pulumi Stack (from the terminal)

You can initialize or select your Pulumi stack directly from your infra directory:

```
cd /absolute/path/to/your/project/infra
pulumi stack init dev   # (or pulumi stack select dev if it already exists)
pulumi up
```

---

## Troubleshooting

- **Error: Invalid workDir passed to local workspace:**
  - Make sure your `.env` file contains the correct `PULUMI_PROJECT_PATH`.
  - Make sure `DOTENV_PATH` is set to your `.env` file and is available in your shell (check with `echo $DOTENV_PATH`).
  - Restart your terminal after editing your shell profile.

---

## Example `.env.example`

```
# Path to your Pulumi infra directory
# PULUMI_PROJECT_PATH=/absolute/path/to/your/project/infra
```

---

This setup allows you to use the MCP server with any project structure, making it flexible and user-friendly for all users. 