const sdk = require("node-appwrite");

const DATABASE_ID = "trist_marketplace";
const CONVERSATIONS = "conversations";
const MESSAGES = "messages";
const SERVICES = "services";
const PROFILES = "provider_profiles";

function response(res, data, status = 200) {
  return res.json(data, status);
}

export default async ({ req, res, log, error }) => {
  try {
    const userId = req.headers["x-appwrite-user-id"];
    if (!userId) return response(res, { error: "Authentication required." }, 401);

    const endpoint = process.env.APPWRITE_FUNCTION_API_ENDPOINT;
    const projectId = process.env.APPWRITE_FUNCTION_PROJECT_ID;
    const apiKey = process.env.APPWRITE_FUNCTION_API_KEY;
    if (!endpoint || !projectId || !apiKey) {
      error("Messaging function environment is incomplete.");
      return response(res, { error: "Messaging service is not configured." }, 500);
    }

    const client = new sdk.Client()
      .setEndpoint(endpoint)
      .setProject(projectId)
      .setKey(apiKey);
    const users = new sdk.Users(client);
    const db = new sdk.TablesDB(client);
    const body = req.bodyJson || {};
    const action = String(body.action || "");

    // Confirm that the injected Appwrite identity is a real project user.
    await users.get({ userId });

    const participantPermissions = (ids) => [
      ...new Set(ids)
    ].flatMap((id) => [sdk.Permission.read(sdk.Role.user(id))]);

    const getConversation = async (conversationId) => {
      if (!conversationId || typeof conversationId !== "string") {
        const e = new Error("Conversation is required.");
        e.status = 400;
        throw e;
      }
      const row = await db.getRow({
        databaseId: DATABASE_ID,
        tableId: CONVERSATIONS,
        rowId: conversationId
      });
      const participants = row.participant_ids || [];
      if (!participants.includes(userId)) {
        const e = new Error("You do not have access to this conversation.");
        e.status = 403;
        throw e;
      }
      return row;
    };

    if (action === "start") {
      const recipientId = String(body.recipientId || "");
      const type = String(body.conversationType || "");
      const subject = String(body.subject || "").trim().slice(0, 180);
      const serviceId = String(body.serviceId || "");
      if (!recipientId || recipientId === userId) {
        return response(res, { error: "Choose another account to contact." }, 400);
      }
      if (!["customer_provider", "provider_collaboration"].includes(type)) {
        return response(res, { error: "Invalid conversation type." }, 400);
      }
      await users.get({ userId: recipientId });

      if (type === "customer_provider") {
        if (!serviceId) return response(res, { error: "A published service is required." }, 400);
        const service = await db.getRow({
          databaseId: DATABASE_ID, tableId: SERVICES, rowId: serviceId
        });
        if (service.status !== "published" || service.owner_id !== recipientId) {
          return response(res, { error: "This service is no longer available." }, 409);
        }
      } else {
        const [senderProfiles, recipientProfiles] = await Promise.all([
          db.listRows({ databaseId: DATABASE_ID, tableId: PROFILES,
            queries: [sdk.Query.equal("owner_id", userId), sdk.Query.limit(1)] }),
          db.listRows({ databaseId: DATABASE_ID, tableId: PROFILES,
            queries: [sdk.Query.equal("owner_id", recipientId), sdk.Query.limit(1)] })
        ]);
        if (!senderProfiles.rows.length || !recipientProfiles.rows.length) {
          return response(res, { error: "Provider collaboration is available to provider accounts." }, 403);
        }
      }

      const participants = [userId, recipientId];
      const row = await db.createRow({
        databaseId: DATABASE_ID,
        tableId: CONVERSATIONS,
        rowId: sdk.ID.unique(),
        data: {
          created_by: userId,
          conversation_type: type,
          participant_ids: participants,
          subject: subject || (type === "provider_collaboration" ? "Provider collaboration" : "Service enquiry"),
          status: "open"
        },
        permissions: participantPermissions(participants)
      });
      return response(res, { conversation: row });
    }

    if (action === "list") {
      const result = await db.listRows({
        databaseId: DATABASE_ID,
        tableId: CONVERSATIONS,
        queries: [
          sdk.Query.contains("participant_ids", userId),
          sdk.Query.orderDesc("$updatedAt"),
          sdk.Query.limit(100)
        ]
      });
      return response(res, { conversations: result.rows || [] });
    }

    if (action === "messages") {
      const conversation = await getConversation(String(body.conversationId || ""));
      const result = await db.listRows({
        databaseId: DATABASE_ID,
        tableId: MESSAGES,
        queries: [
          sdk.Query.equal("conversation_id", conversation.$id),
          sdk.Query.orderAsc("$createdAt"),
          sdk.Query.limit(100)
        ]
      });
      return response(res, { messages: result.rows || [] });
    }

    if (action === "send") {
      const conversation = await getConversation(String(body.conversationId || ""));
      if (conversation.status !== "open") {
        return response(res, { error: "This conversation is closed." }, 409);
      }
      const text = String(body.text || "").trim();
      if (!text) return response(res, { error: "Write a message first." }, 400);
      if (text.length > 5000) return response(res, { error: "Messages must be 5,000 characters or fewer." }, 400);
      const now = new Date().toISOString();
      const message = await db.createRow({
        databaseId: DATABASE_ID,
        tableId: MESSAGES,
        rowId: sdk.ID.unique(),
        data: {
          conversation_id: conversation.$id,
          sender_id: userId,
          body: text,
          message_type: "text"
        },
        permissions: participantPermissions(conversation.participant_ids)
      });
      return response(res, { message });
    }

    if (action === "close") {
      const conversation = await getConversation(String(body.conversationId || ""));
      const updated = await db.updateRow({
        databaseId: DATABASE_ID,
        tableId: CONVERSATIONS,
        rowId: conversation.$id,
        data: { status: "closed" }
      });
      return response(res, { conversation: updated });
    }

    return response(res, { error: "Unknown messaging action." }, 400);
  } catch (e) {
    const status = Number(e.status || e.code) >= 400 && Number(e.status || e.code) < 600
      ? Number(e.status || e.code) : 400;
    log("Messaging request rejected: " + String(e.message || "unknown error"));
    return response(res, { error: e.message || "Messaging request failed." }, status);
  }
};