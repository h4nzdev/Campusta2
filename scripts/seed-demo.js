/**
 * Optional sample data for Supabase.
 *
 * The running application never generates records: this script is the only place the
 * fictional walkthrough dataset lives. Run `npm run db:seed` from the project root
 * to load it, then start the app.
 */
import { getSupabase } from '../src/services/supabaseClient.js'
import { buildSeedState } from './seed-data.js'

const supabase = getSupabase()
const { data, error } = await supabase.rpc('campusta_load_state')
if (error) throw new Error(`Cannot read current state: ${error.message}`)

const { error: saveError } = await supabase.rpc('campusta_save_state', {
  p_state: buildSeedState(),
  p_expected_revision: data?.revision ?? 0,
})
if (saveError) throw new Error(`Cannot write sample data: ${saveError.message}`)

console.log('CAMPUSTA sample data written to Supabase.')
