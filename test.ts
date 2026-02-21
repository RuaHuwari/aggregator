import postgres from "postgres";

async function main() {
  console.log("Start");

  const sql = postgres("postgres://postgres:0595204077@127.0.0.1:5432/gator", {
    connect_timeout: 5,
  });

  console.log("Before query");

  const result = await sql`SELECT 1`;

  console.log("After query", result);

  await sql.end(); // close connection properly
}

main()
  .then(() => {
    console.log("Finished");
  })
  .catch((err) => {
    console.error("ERROR:", err);
  });

