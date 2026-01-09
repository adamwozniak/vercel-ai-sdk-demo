# Azure Functions + Vercel AI SDK - Agentic Workflows Starter

A TypeScript-based Azure Functions template for building agentic AI workflows using the Vercel AI SDK. Perfect for hackathons and rapid prototyping of intelligent agents with tool calling capabilities.

## 🚀 What's Inside

This starter project demonstrates:
- ✅ **Defining AI Agents** using Vercel AI SDK's `Agent` API
- ✅ **Tool Definition & Invocation** - How agents can call external tools/functions
- ✅ **Multiple Model Providers** - Example with Azure AI Foundry (OpenAI)
- ✅ **Azure Functions HTTP Triggers** - Serverless deployment ready
- ✅ **TypeScript** - Full type safety throughout

## 📁 Project Structure

```
.
├── src/
│   ├── index.ts                    # Azure Functions app setup
│   ├── functions/
│   │   └── getJoke.ts             # HTTP-triggered function example
│   └── services/
│       ├── joke-agent.ts          # Agent definition with tools
│       └── model-provider.ts      # Model provider configuration
├── host.json                       # Azure Functions host config
├── local.settings.json            # Local environment variables
├── package.json
└── tsconfig.json
```

## 🛠️ Prerequisites

- **Node.js** 20.x or later
- **Azure Functions Core Tools** v4 ([Install Guide](https://learn.microsoft.com/en-us/azure/azure-functions/functions-run-local))
- **Azure OpenAI** resource or GitHub Models API key

## ⚙️ Setup

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Update `local.settings.json` with your Azure OpenAI credentials:

```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "AZURE_OPENAI_RESOURCE_NAME": "your-resource-name",
    "AZURE_OPENAI_API_KEY": "your-api-key"
  }
}
```

> **Note:** For production, use Azure Key Vault or Managed Identity instead of hardcoding API keys.

### 3. Run Locally

```bash
npm start
```

The function will be available at:
```
http://localhost:7071/api/getJoke
```

### 4. Test the Function

```bash
# Basic request
curl "http://localhost:7071/api/getJoke?name=Adam"

# Or use POST
curl -X POST "http://localhost:7071/api/getJoke" -d "Sarah"
```

## 🤖 Building Agents with Vercel AI SDK

### 1. Defining an Agent

Agents are created using the `Agent` class from the Vercel AI SDK. Here's the basic structure:

```typescript
import { Experimental_Agent as Agent, stepCountIs } from 'ai';
import { ModelProvider } from './model-provider';

const agent = new Agent({
    model: ModelProvider.getAzureOpenAIModel(),
    stopWhen: stepCountIs(20),  // Prevent infinite loops
    instructions: 'Your system prompt here',
    tools: {
        // Tool definitions go here
    },
});

const result = await agent.generate({
    prompt: 'Your user prompt here',
});
```

**Key Components:**
- **`model`** - The LLM to use (configured via model provider)
- **`stopWhen`** - Condition to stop agent execution
- **`instructions`** - System prompt/agent behavior
- **`tools`** - Object containing available tools
- **`generate()`** - Execute the agent with a user prompt

### 2. Defining and Using Tools

Tools allow agents to perform actions or retrieve information. Define tools using the `tool` function:

```typescript
import { tool } from 'ai';
import { z } from 'zod';

tools: {
    jokePreference: tool({
        description: 'Get a joke preference for a user',
        inputSchema: z.object({
            name: z.string().describe('The name of the person'),
        }),
        execute: async ({ name }) => {
            // Your tool logic here
            const preferences = {
                'Adam': ['dad joke', 'cats', 'programming humor'],
                'Sarah': ['puns', 'wordplay', 'light humor'],
            }
            return preferences[name] || ['general humor'];
        },
    }),
}
```

**Tool Structure:**
- **`description`** - Tells the agent when to use this tool
- **`inputSchema`** - Zod schema for type-safe parameters
- **`execute`** - Async function that performs the tool's action

The agent will automatically:
1. Decide when to call tools based on descriptions
2. Extract parameters from context
3. Execute the tool
4. Use results to formulate responses

### 3. Using Different Model Providers

The `model-provider.ts` shows how to configure Azure OpenAI:

```typescript
import { createAzure } from '@ai-sdk/azure';
import { LanguageModel } from 'ai';

export class ModelProvider {
    static getAzureOpenAIModel(): LanguageModel {
        const azure = createAzure({
            resourceName: process.env.AZURE_OPENAI_RESOURCE_NAME,
            apiKey: process.env.AZURE_OPENAI_API_KEY,
        });
        return azure('gpt-4o');  // Model deployment name
    }
}
```

**Other Provider Examples:**

#### GitHub Models
```typescript
import { createAzure } from '@ai-sdk/azure';

static getGitHubModel(): LanguageModel {
    const github = createAzure({
        baseURL: 'https://models.inference.ai.azure.com',
        apiKey: process.env.GITHUB_TOKEN,
    });
    return github('gpt-4o');
}
```

#### OpenAI Direct
```typescript
import { openai } from '@ai-sdk/openai';

static getOpenAIModel(): LanguageModel {
    return openai('gpt-4-turbo');
}
```

## 🔧 Creating Your Own Agent

1. **Create a new service file** in `src/services/`:

```typescript
// src/services/your-agent.ts
import { Experimental_Agent as Agent, stepCountIs, tool } from 'ai';
import { z } from 'zod';
import { ModelProvider } from './model-provider';

export class YourAgent {
    async doSomething(input: string): Promise<string> {
        const agent = new Agent({
            model: ModelProvider.getAzureOpenAIModel(),
            stopWhen: stepCountIs(20),
            instructions: 'Your agent instructions here',
            tools: {
                yourTool: tool({
                    description: 'What this tool does',
                    inputSchema: z.object({
                        param: z.string(),
                    }),
                    execute: async ({ param }) => {
                        // Tool implementation
                        return { result: 'data' };
                    },
                }),
            },
        });

        const result = await agent.generate({
            prompt: input,
        });

        return result.text;
    }
}
```

2. **Create an HTTP function** in `src/functions/`:

```typescript
// src/functions/yourFunction.ts
import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { YourAgent } from "../services/your-agent.js";

export async function yourFunction(
    request: HttpRequest, 
    context: InvocationContext
): Promise<HttpResponseInit> {
    const input = request.query.get('input') || await request.text();
    const agent = new YourAgent();
    const result = await agent.doSomething(input);
    
    return { body: result };
}

app.http('yourFunction', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: yourFunction
});
```

## 📚 Key Dependencies

- **`@azure/functions`** - Azure Functions runtime for Node.js
- **`ai`** - Vercel AI SDK (Agent API, tools)
- **`@ai-sdk/azure`** - Azure OpenAI provider for Vercel AI SDK
- **`zod`** - Schema validation for tool parameters

## 🎯 Hackathon Tips

### Quick Iterations
```bash
# Watch mode for auto-rebuild
npm run watch

# In another terminal
npm start
```

### Agent Design Patterns

1. **Research Agent** - Use tools to search, retrieve, and synthesize information
2. **Workflow Agent** - Chain multiple tool calls to complete complex tasks
3. **Decision Agent** - Use tools to gather data and make recommendations
4. **Creative Agent** - Generate content using tools for inspiration/data

### Common Tools to Implement

- **Data Retrieval** - Fetch from databases, APIs, files
- **Calculations** - Perform complex computations
- **External APIs** - Call third-party services
- **State Management** - Track conversation context
- **Validation** - Check data against rules/constraints

##  Additional Resources

- [Vercel AI SDK Documentation](https://sdk.vercel.ai/docs)
- [Azure Functions TypeScript Guide](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-node)
- [Azure OpenAI Service](https://learn.microsoft.com/en-us/azure/ai-services/openai/)
- [GitHub Models](https://github.com/marketplace/models)

---

**Happy Hacking! 🎉**
