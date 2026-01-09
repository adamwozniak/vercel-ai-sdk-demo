import { createAzure } from '@ai-sdk/azure';
import { LanguageModel } from 'ai';


export class ModelProvider {
    static getAzureOpenAIModel(): LanguageModel {
        const azure = createAzure({
            resourceName: process.env.AZURE_OPENAI_RESOURCE_NAME,
            apiKey: process.env.AZURE_OPENAI_API_KEY,
        });
        const model = azure('gpt-4o');
        return model;
    }
}