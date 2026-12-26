
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kzfbwudwvitsdlcpxchu.supabase.co'

const supabaseKey = 'sb_publishable_HQmL2HxzBWxrcaxK-nuRig_MRKYn4e5'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)
