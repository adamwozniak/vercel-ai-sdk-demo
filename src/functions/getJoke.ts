import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { JokeAgent } from "../services/joke-agent.js";

export async function getJoke(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    context.log(`Http function processed request for url "${request.url}"`);

    const name = request.query.get('name') || await request.text() || 'world';
    const jokeAgent = new JokeAgent();
    const joke = await jokeAgent.tellJoke(name);

    return { body: joke };
};

app.http('getJoke', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    handler: getJoke
});
