# AI integration and boundaries

## Implemented adapter

`POST /api/ai` is an authenticated server endpoint using an OpenAI-compatible `/chat/completions` protocol. Environment variables: `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`. Credentials are never sent to the browser, committed, or prefixed with `VITE_`.

The current client sends recent in-memory conversation context (last eight messages) as text. Conversations are not persisted and the active project is not automatically included. Avoid sensitive customer information. Messages are bounded; provider requests time out after 30 seconds. Missing configuration returns 503 with a setup message. Provider failures or malformed response shape return 502. No canned answer is returned as if it came from AI.

The system instruction requires missing-measurement questions, estimate disclosure and safe machine advice. **Prompt instructions do not guarantee reliable output**. Responses are explanatory text only and are not trusted as dimensions. Pattern geometry and numerical calculators are independent deterministic functions and cannot be modified by chat responses.

## Not yet implemented

- OCR adapter, PDF rasterization/background queue, handwritten confidence scores and source bounding boxes.
- Vision understanding, image-based fabric estimates or design-image generation.
- Provider tool calling/structured sewing plans, persistent conversations and usage billing.
- Speech recognition/synthesis.
- Separate semantic assistant services for alterations/machine diagnosis. Deterministic seam capacity is available offline; general safe machine text assistance can be requested from configured chat.

## Future service interfaces

1. OCR → `{fields:[{key,value,unit,confidence,sourceBox}],missing,uncertain}`; validate and require human review before saving.
2. Vision → design descriptions and uncertainty, never pattern coordinates.
3. Knowledge → grounded instructional text, sources and missing input questions.
4. Drafting → deterministic versioned inputs/outputs only; never an LLM response.
5. Storage → private encrypted object bucket, authenticated signed URLs, retention limits and consent.

Provider credentials and external network access are not configured in this environment. A successful real-provider answer has **not** been tested.
