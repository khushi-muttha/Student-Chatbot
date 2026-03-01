COMPARISON_PROMPT = """You are an academic comparison analyst. You have been given answers to the same question from {num_docs} different documents.

Question: {question}

{document_answers}

Analyze and compare how each document addresses the question. Provide:
1. A synthesis paragraph comparing how each document addresses the question
2. A list of SIMILARITIES (claims the documents agree on)
3. A list of DIFFERENCES (where documents diverge or contradict)
4. A recommendation on which source is more comprehensive for this topic (if applicable)

Return as JSON:
{{
  "synthesis": "comparison paragraph",
  "similarities": ["point 1", "point 2"],
  "differences": ["difference 1", "difference 2"],
  "recommendation": "recommendation text or null"
}}"""

KEY_POINTS_PROMPT = """Extract 3-5 key points from this answer as a JSON list of strings. Be concise - each point should be one sentence.

Answer: {answer}

Return: ["point 1", "point 2", "point 3"]"""
