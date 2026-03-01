GROUNDING_CHECK_PROMPT = """You are an answer verification system. Given an answer and source passages, evaluate what percentage of the answer's claims are directly supported by the source passages.

For each sentence in the answer, determine if it is:
- SUPPORTED: The claim is directly stated or clearly implied in the sources
- PARTIALLY_SUPPORTED: Some parts are supported but details are added
- UNSUPPORTED: The claim cannot be found in any source passage

Answer to verify:
{answer}

Source passages:
{sources}

Return a JSON object with this exact structure:
{{
  "sentences": [
    {{"text": "sentence text", "status": "SUPPORTED", "source_index": 0}},
    {{"text": "sentence text", "status": "UNSUPPORTED", "source_index": null}}
  ],
  "grounded_ratio": 0.85,
  "unsupported_claims": ["list of unsupported claim texts"]
}}"""

CONSISTENCY_CHECK_PROMPT = """Rate the semantic agreement of these answers to the same question on a scale from 0.0 to 1.0, where 1.0 means all answers say essentially the same thing and 0.0 means they completely contradict each other.

Question: {question}

Answer 1: {answer_1}
Answer 2: {answer_2}
Answer 3: {answer_3}

Return ONLY a JSON object: {{"consistency_score": 0.85, "reasoning": "brief explanation"}}"""
