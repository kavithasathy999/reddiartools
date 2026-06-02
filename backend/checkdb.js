const db = require("./config/db");

db.query("SHOW TABLES", (err, tables) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log("Tables:", tables);
  const tablesList = tables.map(t => Object.values(t)[0]);
  const checkNextTable = (index) => {
    if (index >= tablesList.length) {
      process.exit();
    }
    const tableName = tablesList[index];
    console.log(`\n================= TABLE: ${tableName} =================`);
    db.query(`SELECT COUNT(*) as count FROM \`${tableName}\``, (err, countRes) => {
      if (err) {
        console.error(err);
      } else {
        console.log(`Total Rows: ${countRes[0].count}`);
      }
      db.query(`SELECT * FROM \`${tableName}\` LIMIT 10`, (err, rows) => {
        if (err) {
          console.error(err);
        } else {
          console.log("Sample Rows:", rows);
        }
        checkNextTable(index + 1);
      });
    });
  };
  checkNextTable(0);
});
