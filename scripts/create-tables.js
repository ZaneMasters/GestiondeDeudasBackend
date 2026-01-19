import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand
} from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({
  region: "us-east-1",
  endpoint: "http://127.0.0.1:8000",
  credentials: {
    accessKeyId: "x",
    secretAccessKey: "x"
  }
});

async function tableExists(tableName) {
  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const tableName = "DebtCache";

  if (await tableExists(tableName)) {
    console.log(`ℹ️ Tabla ${tableName} ya existe`);
    return;
  }

  await client.send(
    new CreateTableCommand({
      TableName: tableName,
      AttributeDefinitions: [
        { AttributeName: "userId", AttributeType: "S" }
      ],
      KeySchema: [
        { AttributeName: "userId", KeyType: "HASH" }
      ],
      BillingMode: "PAY_PER_REQUEST"
    })
  );

  console.log(`✅ Tabla ${tableName} creada`);
}

main()
  .then(() => process.exit(0))
  .catch(err => {
    console.error("❌ Error DynamoDB:", err);
    process.exit(1);
  });
