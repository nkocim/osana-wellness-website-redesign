'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut, LoaderCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export function SignOutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/')
    router.refresh()
  }

  return <button className="account-signout" type="button" onClick={signOut} disabled={pending}>{pending ? <LoaderCircle className="auth-spinner" size={15} /> : <LogOut size={15} />} Sign out</button>
}
