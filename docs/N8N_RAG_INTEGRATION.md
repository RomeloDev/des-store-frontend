# DES Strong Motors vehicle inquiry RAG lab

This development lab retrieves fictional dealership policies and uses Gemini to draft a summary, a shopper reply, and internal staff notes. The published vehicle inquiry webhook continues to use its existing workflow.

## Architecture

```mermaid
flowchart LR
    A[Manual knowledge base run] --> B[Prepare and split three synthetic documents]
    B --> C[Simple Vector Store]
    D[Manual lab run] --> E[RAG Sample Inquiry]
    E --> F[Get Many]
    C --> F
    F --> G[Prepare RAG Context]
    G --> H[Gemini Basic LLM Chain]
    H --> I[Prepare Draft Response]
```

| Node | Settings and role |
| --- | --- |
| Prepare Document and Split Documents | Edit Fields contains the three synthetic policies. Split Documents emits one item per policy. The first line of each document is its title. |
| Default Data Loader | JSON, Load Specific Data. Reads `{{ $json.document }}`. The short policies each fit in one document chunk. |
| Simple Vector Store | Insert Documents with memory key `des_vehicle_rag_lab`. Clear Store replaces this lab dataset when you rerun insertion. |
| Retrieve Relevant Documents | Get Many using the same memory key and the shopper's `message` as the query. Limit is two. Always Output Data lets the next node run when retrieval returns no passages. |
| Prepare RAG Context | Reads the original inquiry by node name and emits one item. It keeps the vector hits in `retrieval_candidates` and applies a topic filter for the three sample policies. Inspect `retrieved_passages` to see what Gemini received. |
| Format Agent Response | Basic LLM Chain with a Gemini chat model and a Structured Output Parser. The prompt gives Gemini the inquiry and retrieved passages and instructs it to defer unanswered questions to staff. |
| Prepare Draft Response | Reads the original integer inquiry ID and validates the parsed draft. It adds references only from the passages supplied to Gemini and returns the four Laravel fields. With no relevant passages, it uses a short staff-verification reply for unanswered details. |

Both embedding nodes use `models/gemini-embedding-001`. The chat node uses `models/gemini-3.1-flash-lite`. This n8n instance's existing Basic LLM Chain returns structured results under `output`. The lab verifies that structure before mapping the response.

## Credentials and import

The exports include references to the existing Gemini credential and contain no API key values.

1. In n8n, import [des-rag-knowledge-base.json](n8n/des-rag-knowledge-base.json) and [des-rag-lab.json](n8n/des-rag-lab.json) if you need a fresh copy. The exports have manual triggers. In the configured local instance, use the named lab workflows directly.
2. On a different instance, select your Google Gemini credential in the knowledge-base embedding node and in the lab's embedding and chat nodes. The same Gemini credential can serve all three nodes. [n8n Google Gemini credentials](https://docs.n8n.io/integrations/builtin/credentials/googleai/)
3. Execute **DES Strong Motors - RAG Knowledge Base** in the editor. The vector store should output three documents. Check that all three titles are present.
4. Execute **DES Strong Motors - RAG Lab** in the same running n8n instance. Inspect **Retrieve Relevant Documents** and then **Prepare RAG Context**. The context node should emit one item even if it receives two retrieval hits.
5. Inspect **Prepare Draft Response**. Expect an integer `inquiry_id` matching the sample, two non-blank strings named `summary` and `draft_reply`, and an array of strings named `staff_notes`.

## Synthetic acceptance checks

Change only the `id` and `message` fields in **RAG Sample Inquiry** between runs. These rows describe the expected results.

| ID | Shopper message | Expected check |
| --- | --- | --- |
| 1001 | What time does the Demo Cebu branch open on Saturdays, and can I visit the showroom? | The reply says 9:00 AM to 5:00 PM on Saturday and leaves visit confirmation to staff. Look for Branch Hours and Showroom Visit Policy among the retrieved passages. |
| 1002 | How much is the down payment for the Honda PCX160? | The reply defers the financing question to staff and contains no invented amount. The store may return nearest documents even when none answers the question. |
| 1003 | Is the Demo Cebu branch open on Sunday, and is the Honda PCX160 available in stock? | The reply says the branch is closed on Sundays and leaves availability for verification. A staff note calls for checking live stock. |

For each case, compare the retrieved titles with the reply, check the staff notes, and confirm the ID and all four response fields. For an empty-store check, temporarily change the retrieval key to an unused lab key. The context should contain an empty passage list, and the draft should defer factual answers to staff. Restore `des_vehicle_rag_lab` afterward.

### Verified results on n8n 3.5.8

I ran the same insertion and retrieval chains with live Gemini in one CLI process so they could share the in-memory store. The run indexed three documents and verified the four-field response and matching inquiry ID in all four cases.

| Case | Passages supplied to Gemini | Observed reply behavior |
| --- | --- | --- |
| A | Branch Hours and Showroom Visit Policy | Gave the Saturday hours and asked staff to verify the visit. |
| B | None. The topic filter excluded both nearest hits. | Deferred the financing and down payment details to staff. |
| C | Branch Hours | Said the branch was closed on Sundays and asked staff to check live inventory. |
| Empty store | None. The query returned zero hits. | Preserved the inquiry and returned the staff-verification reply. |

## Limitations and production integration

- Simple Vector Store uses process-local memory. Insert and retrieve in the same running n8n process. Separate CLI invocations start separate processes. When the app restarts or memory is cleared, reinsert the documents. The key is shared on the instance, so keep this store limited to synthetic material. [n8n Simple Vector Store](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.vectorstoreinmemory)
- Ranking can return unrelated passages. The topic filter is specific to these three sample policies and should be revisited if you add documents or support more languages. Staff still review drafts for accurate claims.
- Before using RAG for live inquiries, curate approved and dated dealership content and move it into a persistent store with restricted access. Test supported, missing, mixed, and maliciously phrased questions against that content. Add retrieval ahead of generation in a separate staging workflow and verify Laravel's four-field response contract before switching the existing webhook.
- Live inventory should come from Laravel. Staff review, drafting, and sending remain separate steps.
