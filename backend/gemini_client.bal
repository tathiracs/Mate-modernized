import ballerina/http;

final http:Client geminiClient = check new ("https://generativelanguage.googleapis.com");

function geminiChat(string message, string context, json[]? history) returns json|error {
    string truncatedContext = context.length() > 30000 ? context.substring(0, 30000) : context;
    string systemInstruction = string `You are an advanced AI Study Buddy for a student platform.
You have access to the following study material content:

--- MATERIAL START ---
${truncatedContext}
--- MATERIAL END ---

Answer the student's questions based strictly on this material.
Be concise, encouraging, and academic.
If the answer isn't in the notes, say so politely.
Format your answers with Markdown for readability (lists, bolding).`;

    json[] contents = [];
    if history is json[] {
        foreach json msg in history {
            contents.push(msg);
        }
    }
    contents.push({
        "role": "user",
        "parts": [{"text": message}]
    });

    json requestBody = {
        "system_instruction": {
            "parts": [{"text": systemInstruction}]
        },
        "contents": contents
    };

    json respJson = check callGemini(requestBody);
    string text = check extractGeminiText(respJson);

    return {text};
}

function geminiSearch(string query) returns json|error {
    json requestBody = {
        "contents": [
            {
                "parts": [{"text": string `Answer the following student query concisely. Query: ${query}`}]
            }
        ],
        "tools": [{"google_search": {}}]
    };

    json respJson = check callGemini(requestBody);
    string text = check extractGeminiText(respJson);

    json[] sources = [];
    json|error candidates = respJson.candidates;
    if candidates is json[] && candidates.length() > 0 {
        json|error chunks = candidates[0].groundingMetadata.groundingChunks;
        if chunks is json[] {
            foreach json chunk in chunks {
                json|error web = chunk.web;
                if web is map<json> {
                    sources.push(web);
                }
            }
        }
    }

    return {text, sources};
}

function geminiFlashcards(string content) returns json|error {
    string truncated = content.length() > 10000 ? content.substring(0, 10000) : content;
    string prompt = string `Analyze the following study material and create 5-10 high-quality flashcards.
Focus on key definitions, formulas, and important concepts.
Return ONLY a JSON array of objects with 'front' and 'back' properties.
Do not use markdown formatting.

Content:
${truncated}`;

    json requestBody = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    };

    json respJson = check callGemini(requestBody);
    string text = check extractGeminiText(respJson);

    return check text.fromJsonString();
}

function geminiConceptMap(string content, string title) returns json|error {
    string truncated = content.length() > 15000 ? content.substring(0, 15000) : content;
    string prompt = string `Analyze the following study notes titled "${title}".
Create a concept map representing the core topic, 4-6 main sub-concepts found in the text,
and 1-2 external related topics.

Return JSON with this structure:
{
  "nodes": [{"id": "1", "label": "Topic", "type": "core|related|external", "description": "..."}],
  "edges": [{"source": "1", "target": "2", "label": "relationship"}]
}

Text: ${truncated}`;

    json requestBody = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    };

    json respJson = check callGemini(requestBody);
    string text = check extractGeminiText(respJson);

    return check text.fromJsonString();
}

function geminiAnalyzeFile(string filename) returns json|error {
    string prompt = string `Analyze a student study file named "${filename}".
Based on the filename, generate:
- title: A professional title
- subject: The likely subject (e.g., Mathematics, Computer Science)
- description: A concise 2-sentence description
- tags: 3 relevant tags

Return as JSON: {"title":"...","subject":"...","description":"...","tags":["...","...","..."]}`;

    json requestBody = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    };

    json respJson = check callGemini(requestBody);
    string text = check extractGeminiText(respJson);

    return check text.fromJsonString();
}

function callGemini(json requestBody) returns json|error {
    string path = string `/v1beta/models/${geminiModel}:generateContent`;
    http:Response response = check geminiClient->post(path, requestBody,
        {"Content-Type": "application/json", "x-goog-api-key": geminiApiKey});
    if response.statusCode < 200 || response.statusCode >= 300 {
        return error("AI service request failed (" + response.statusCode.toString() + ")");
    }
    return check response.getJsonPayload();
}

function extractGeminiText(json response) returns string|error {
    json|error candidates = response.candidates;
    if candidates is json[] && candidates.length() > 0 {
        json|error parts = candidates[0].content.parts;
        if parts is json[] && parts.length() > 0 {
            json|error text = parts[0].text;
            if text is string {
                return text;
            }
        }
    }
    return error("AI service returned no text. Please try again.");
}
