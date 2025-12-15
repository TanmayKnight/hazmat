'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function createProject(formData: FormData) {
    const name = formData.get('name') as string
    const address = formData.get('address') as string

    const supabase = await createClient()

    // Get current user to link project
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    const { error } = await supabase.from('projects').insert({
        name,
        address,
        user_id: user.id,
        status: 'draft'
    })

    if (error) {
        console.error(error)
        return { error: error.message }
    }

    redirect('/dashboard')
}
