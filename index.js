const { VertexAI } = require('@google-cloud/vertexai');
const axios = require('axios');

/**
 * Google Cloud Function handler for EchoLearn
 * Handles Vertex AI and ElevenLabs API calls
 */
exports.explainHandler = async (req, res) => {
    // Handle CORS
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }

    try {
        const { text, mode, voiceId, apiKeys } = req.body;

        // Validate input
        if (!text || !mode) {
            return res.status(400).json({
                error: 'Missing required fields: text and mode are required'
            });
        }

        // Get API keys from request body or environment variables
        const vertexApiKey = apiKeys?.vertexApiKey || process.env.VERTEX_AI_API_KEY;
        const vertexProjectId = apiKeys?.vertexProjectId || process.env.VERTEX_AI_PROJECT_ID;
        const vertexLocation = apiKeys?.vertexLocation || process.env.VERTEX_AI_LOCATION || 'us-central1';
        const elevenLabsApiKey = apiKeys?.elevenLabsApiKey || process.env.ELEVENLABS_API_KEY;
        const finalVoiceId = voiceId || apiKeys?.elevenLabsVoiceId || process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';

        if (!vertexApiKey || !vertexProjectId) {
            return res.status(400).json({
                error: 'Vertex AI credentials not provided. Please provide vertexApiKey and vertexProjectId.'
            });
        }

        if (!elevenLabsApiKey) {
            return res.status(400).json({
                error: 'ElevenLabs API key not provided.'
            });
        }

        // Construct prompt based on mode
        let prompt;
        if (mode === 'story') {
            prompt = `Please provide a comprehensive, human-like explanation of the following content. Make it engaging and easy to understand, as if you're explaining it to a friend in a natural conversation. Be narrative and engaging with metaphors and flow.

Content:
${text.substring(0, 10000)}`;
        } else {
            prompt = `Please provide a brief introduction to the following content and be ready to answer follow-up questions. Keep your response concise and conversational, like a friendly tutor.

Content:
${text.substring(0, 10000)}`;
        }

        // Call Vertex AI (Gemini Flash)
        const vertexAI = new VertexAI({
            project: vertexProjectId,
            location: vertexLocation,
        });

        const model = vertexAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
        });

        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });

        const explanation = result.response.candidates[0].content.parts[0].text;

        // Call ElevenLabs API
        const elevenLabsResponse = await axios.post(
            `https://api.elevenlabs.io/v1/text-to-speech/${finalVoiceId}`,
            {
                text: explanation,
                model_id: 'eleven_multilingual_v2',
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.75,
                    style: 0.0,
                    use_speaker_boost: true
                }
            },
            {
                headers: {
                    'Accept': 'audio/mpeg',
                    'Content-Type': 'application/json',
                    'xi-api-key': elevenLabsApiKey
                },
                responseType: 'arraybuffer'
            }
        );

        // Convert audio buffer to base64
        const audioBase64 = Buffer.from(elevenLabsResponse.data).toString('base64');

        // Return response
        res.status(200).json({
            explanation: explanation,
            audioBase64: audioBase64
        });

    } catch (error) {
        console.error('Error in explainHandler:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
};


