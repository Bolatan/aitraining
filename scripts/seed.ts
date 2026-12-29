import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
// Import after env is loaded. The runtime seeder is insert-only.
async function main() {
  const { connectToDatabase } = await import('../src/lib/db');
  const connection = await connectToDatabase();
  await connection.disconnect();
  console.log('Insert-only seed completed. Existing records preserved.');
}
main().catch(error => { console.error('Seed failed:', error); process.exitCode = 1; });
