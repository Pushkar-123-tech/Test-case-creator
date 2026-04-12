import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const adminSupabase = serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;

const tables = ['test_cases', 'code_analysis', 'chat_history'];

async function clearTable(tableName) {
  console.log(`Deleting all rows from ${tableName}...`);
  const { error } = await supabase.from(tableName).delete().neq('id', '');
  if (error) {
    console.error(`Failed to clear ${tableName}:`, error.message);
  } else {
    console.log(`✅ Cleared ${tableName}`);
  }
}

async function clearUsers() {
  if (!adminSupabase) {
    console.warn('No SUPABASE_SERVICE_ROLE_KEY configured — cannot delete auth users.');
    return;
  }

  console.log('Deleting all auth users...');
  const { data, error } = await adminSupabase.auth.admin.listUsers();
  if (error) {
    console.error('Failed to list users:', error.message);
    return;
  }

  const users = data?.users || [];
  if (users.length === 0) {
    console.log('No auth users found.');
    return;
  }

  for (const user of users) {
    const { error: deleteError } = await adminSupabase.auth.admin.deleteUser(user.id);
    if (deleteError) {
      console.error(`Failed to delete user ${user.id}:`, deleteError.message);
    } else {
      console.log(`✅ Deleted user ${user.id}`);
    }
  }
}

async function run() {
  console.log('Starting cleanup...');

  for (const table of tables) {
    await clearTable(table);
  }

  await clearUsers();

  console.log('Cleanup complete.');
}

run().catch((error) => {
  console.error('Unexpected error during cleanup:', error);
});
