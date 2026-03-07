# Scalable Chat Application

This project is a scalable chat application that demonstrates how to handle many WebSocket connections and persist messages efficiently using Kafka and PostgreSQL.

### Diagram

![Scalable Pub/Sub WebSocket Architecture](./assets/scalable-PUB_SUB-model-for-websocket.svg)

### The Problem with Simple WebSockets

A single server handling all WebSocket connections is a single point of failure. If that server goes down, the whole chat system stops working. Also, one server can only handle few connections at once. Also, directly writing messages to a database from the chat server can also become a bottleneck to DB under heavy load.

### How To Solves It ?

This application uses following technologies to create a scalable chat system:

- **Redis Pub/Sub:** For real-time message broadcasting across multiple server instances. This allows us to run many servers in parallel.
- **Kafka:** As a message broker to handle high throughput of messages. Instead of writing to the database directly, our servers produce messages to a Kafka topic.
- **PostgreSQL:** A separate consumer service reads messages from Kafka and saves them to a PostgreSQL database. This decouples the database from the main application and allows for more robust message persistence.

### Architecture

The message flow is as follows:

1.  A user sends a message via a WebSocket connection to one of the servers.
2.  The server publishes the message to a Redis channel.
3.  The server that received the message also produces it to a Kafka topic simultaneously. In this way, data duplication issue is resolved.
4.  All other servers are subscribed to this Redis channel and receive the message.
5.  Each server then broadcasts the message to all the users connected to it.
6.  A dedicated Kafka consumer process reads messages from the topic and saves them to the PostgreSQL database.

This architecture ensures that the application is both horizontally scalable and can handle a large volume of messages without overwhelming the database.

### Project Structure

This is a monorepo using Turborepo. It contains a few different parts:

- `apps/web`: The frontend of the chat application, built with Next.js.
- `apps/server`: The backend server, built with Node.js. It handles WebSocket connections, communicates with Redis for pub/sub, and produces messages to Kafka.
- `packages/ui`: Shared React components used in the web app.
- `packages/eslint-config`: Shared ESLint configurations.
- `packages/typescript-config`: Shared TypeScript configurations.

### How to Get Started

To get the project running, you need to have Node.js and yarn installed.

1.  **Install dependencies:**

    ```sh
    yarn install
    ```

2.  **Set up environment variables:**

    There is an `example.env` file in `apps/server`. Copy it to a new file named `.env` in the same directory and fill in the necessary values for your Redis, Kafka, and PostgreSQL connections.

3.  **Run the development servers:**

    This command will start both the `web` and `server` applications.

    ```sh
    yarn dev
    ```

### Available Scripts

- `yarn dev`: Starts the development servers for all applications.
- `yarn build`: Builds all applications for production.
- `yarn lint`: Lints all the code in the repository.
- `yarn clean`: Deletes `node_modules` and build outputs from all packages.

```sh
npx turbo build --filter=docs
yarn exec turbo build --filter=docs
pnpm exec turbo build --filter=docs
```

### Develop

To develop all apps and packages, run the following command:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended):

```sh
cd my-turborepo
turbo dev
```

Without global `turbo`, use your package manager:

```sh
cd my-turborepo
npx turbo dev
yarn exec turbo dev
pnpm exec turbo dev
```

You can develop a specific package by using a [filter](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters):

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed:

```sh
turbo dev --filter=web
```

Without global `turbo`:

```sh
npx turbo dev --filter=web
yarn exec turbo dev --filter=web
pnpm exec turbo dev --filter=web
```

### Remote Caching

> [!TIP]
> Vercel Remote Cache is free for all plans. Get started today at [vercel.com](https://vercel.com/signup?utm_source=remote-cache-sdk&utm_campaign=free_remote_cache).

Turborepo can use a technique known as [Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching) to share cache artifacts across machines, enabling you to share build caches with your team and CI/CD pipelines.

By default, Turborepo will cache locally. To enable Remote Caching you will need an account with Vercel. If you don't have an account you can [create one](https://vercel.com/signup?utm_source=turborepo-examples), then enter the following commands:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended):

```sh
cd my-turborepo
turbo login
```

Without global `turbo`, use your package manager:

```sh
cd my-turborepo
npx turbo login
yarn exec turbo login
pnpm exec turbo login
```

This will authenticate the Turborepo CLI with your [Vercel account](https://vercel.com/docs/concepts/personal-accounts/overview).

Next, you can link your Turborepo to your Remote Cache by running the following command from the root of your Turborepo:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed:

```sh
turbo link
```

Without global `turbo`:

```sh
npx turbo link
yarn exec turbo link
pnpm exec turbo link
```

## Useful Links

Learn more about the power of Turborepo:

- [Tasks](https://turborepo.dev/docs/crafting-your-repository/running-tasks)
- [Caching](https://turborepo.dev/docs/crafting-your-repository/caching)
- [Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching)
- [Filtering](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters)
- [Configuration Options](https://turborepo.dev/docs/reference/configuration)
- [CLI Usage](https://turborepo.dev/docs/reference/command-line-reference)
