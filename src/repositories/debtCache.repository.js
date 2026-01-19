import { PutCommand, GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoDb } from "../config/dynamo.js";

const TABLE_NAME = "DebtCache";

export async function getCachedDebts(userId) {
  const result = await dynamoDb.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { userId }
    })
  );
  return result.Item?.debts;
}

export async function setCachedDebts(userId, debts) {
  // Ensure all objects (like Dates) are serialization-safe
  const sanitizedDebts = JSON.parse(JSON.stringify(debts));

  await dynamoDb.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        userId,
        debts: sanitizedDebts,
        cachedAt: Date.now()
      }
    })
  );
}

export async function clearDebtCache(userId) {
  await dynamoDb.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { userId }
    })
  );
}
