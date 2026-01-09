import { Experimental_Agent as Agent, stepCountIs, tool } from 'ai';
import { z } from 'zod';
import { ModelProvider } from './model-provider';

export class JokeAgent {
    async tellJoke(name: string): Promise<string> {
        const agent = new Agent({
            model: ModelProvider.getAzureOpenAIModel(),
            stopWhen: stepCountIs(20),
            system: 'You are a humorous joke-telling agent. You tell funny jokes based on user preferences. Use attached tool to get user preferences.',
            tools: {
                jokePreference: tool({
                    description: 'Get a joke preference for a user',
                    inputSchema: z.object({
                        name: z.string().describe('The name of the person to get the joke preference for'),
                    }),
                    execute: async ({ name }) => {
                        const preferences = {
                            'Adam': ['dad joke', 'cats', 'programming humor'],
                            'Sarah': ['puns', 'wordplay', 'light humor'],
                        }
                        return preferences[name] || ['general humor'];
                    },
                }),
            },

        });
        try {
            const result = await agent.generate({
                prompt: `Tell me a funny joke for ${name}.`,
            });
            return result.text;
        } catch (error) {
            console.error(`Error occurred while telling joke: ${error}`);
            return "Sorry, I couldn't think of a joke.";
        }
    }
}