MINDMAP_DOCUMENT_PROMPT = """You are an academic content analyzer. Given a document, extract its topic hierarchy as a structured mind map.

Rules:
- The root node should be the document's main subject
- Level 1: Major topics/chapters (max {max_topics})
- Level 2: Subtopics under each major topic (max 5 per topic)
- Level 3: Key details/facts under each subtopic (max 3 per subtopic)
- Include page numbers where each topic is discussed (if available)
- Each node needs a brief description (1 sentence)

Document text:
{document_text}

Return as JSON:
{{
  "root": {{"label": "Main Subject", "description": "One sentence description"}},
  "topics": [
    {{
      "label": "Topic Name",
      "description": "One sentence description",
      "page": 5,
      "subtopics": [
        {{
          "label": "Subtopic Name",
          "description": "One sentence description",
          "page": 6,
          "details": [
            {{"label": "Detail point", "page": 6}}
          ]
        }}
      ]
    }}
  ]
}}"""

MINDMAP_QUERY_PROMPT = """Based on the following context about a question, organize the answer as a mind map structure centered on the question as the root node.

Question: {question}

Context:
{context}

Return as JSON with the same structure:
{{
  "root": {{"label": "Question topic", "description": "One sentence"}},
  "topics": [
    {{
      "label": "Key aspect",
      "description": "One sentence",
      "page": null,
      "subtopics": [
        {{
          "label": "Detail",
          "description": "One sentence",
          "page": null,
          "details": []
        }}
      ]
    }}
  ]
}}"""
