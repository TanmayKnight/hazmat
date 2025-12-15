'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createLocation(formData: FormData) {
    const name = formData.get('name') as string
    const projectId = formData.get('projectId') as string

    const supabase = await createClient()
    const { error } = await supabase.from('locations').insert({
        name,
        project_id: projectId
    })

    if (error) return { error: error.message }

    revalidatePath(`/dashboard/inspection/${projectId}`)
}

export async function createItem(formData: FormData) {
    const material = formData.get('material') as string
    const locationId = formData.get('locationId') as string

    const supabase = await createClient()
    const { error } = await supabase.from('items').insert({
        material_description: material,
        location_id: locationId,
        condition: 'good', // Default
        quantity: '1' // Default
    })

    if (error) return { error: error.message }

    // Need to know projectId to revalidate correct path. 
    // Ideally we pass it or just revalidate layout? 
    // For MVP, we'll revalidate the current page.
    // Actually, we can fetch the location to find the project, but we can just use the Referer header implicitly by revalidatePath of the page.
    // Or pass projectId in hidden field.
}
