# EchoLearn - AI Voice Learning Platform

A client-server application that uses Vertex AI (Gemini) and ElevenLabs to generate voice explanations from PDFs, topics, or websites.

## Project Structure

- `index.js` - Backend (Google Cloud Function) - Handles Vertex AI and ElevenLabs API calls
- `index.html` - Frontend - Handles PDF extraction, website scraping, and audio playback
- `styles.css` - Styling for the application
- `package.json` - Node.js dependencies

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Environment Variables (Optional)

You can set these in your environment or pass them through the frontend UI:

```bash
export VERTEX_AI_PROJECT_ID="your-project-id"
export VERTEX_AI_LOCATION="us-central1"
export ELEVENLABS_API_KEY="your-api-key"
export ELEVENLABS_VOICE_ID="your-voice-id"  # Optional
```

### 3. Run the Backend

For local development:

```bash
npm start
```

This will start the function on `http://localhost:8080`

### 4. Open the Frontend

Open `index.html` in your browser. The frontend will connect to `http://localhost:8080` by default.

## Usage

1. Enter your API keys in the "API Configuration" section (or set them as environment variables)
2. Choose your explanation mode (Story or Conversation)
3. Hover over a tab (PDF, Topic, or Website) to reveal the input field
4. Provide your input and click "Start Explanation"
5. The explanation will be generated and played as audio

## Features

- **PDF Text Extraction**: Extracts text from uploaded PDF files using PDF.js
- **Website Scraping**: Fetches and parses content from websites
- **Topic Input**: Direct text input for explanations
- **Two Modes**: Story mode (narrative) or Conversation mode (interactive)
- **Voice Synthesis**: Uses ElevenLabs for natural voice output
- **Dark Mode**: Toggle between light and dark themes

## API Endpoints

### POST `/explainHandler`

Request body:
```json
{
  "text": "Content to explain",
  "mode": "story" | "conversation",
  "voiceId": "optional-voice-id",
  "apiKeys": {
    "vertexProjectId": "project-id",
    "vertexApiKey": "optional-api-key",
    "vertexLocation": "us-central1",
    "elevenLabsApiKey": "api-key",
    "elevenLabsVoiceId": "optional-voice-id"
  }
}
```

Response:
```json
{
  "explanation": "Generated explanation text",
  "audioBase64": "base64-encoded-audio"
}
```

## Deployment

To deploy as a Google Cloud Function:

```bash
gcloud functions deploy explainHandler \
  --runtime nodejs18 \
  --trigger http \
  --allow-unauthenticated
```


