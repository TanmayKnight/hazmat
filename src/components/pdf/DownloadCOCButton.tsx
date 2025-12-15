'use client'

import { createClient } from '@/lib/supabase/client'
import { PDFDownloadLink } from '@react-pdf/renderer'
import { ClipboardList, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { ChainOfCustodyPDF, ProjectWithSamples } from '@/lib/pdf/ChainOfCustodyPDF'

export function DownloadCOCButton({ projectId }: { projectId: string }) {
    const [data, setData] = useState<ProjectWithSamples | null>(null)
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handlePrepare = async () => {
        setLoading(true)

        // 1. Fetch Project
        const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single()
        if (!project) return setLoading(false)

        // 2. Fetch Inspector Profile
        const { data: { user } } = await supabase.auth.getUser()
        let inspector = null
        if (user) {
            const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
            inspector = profile
        }

        // 3. Fetch Samples with Item & Location relations
        // Supabase select modifiers are tricky with deep nesting, doing simpler joins
        const { data: samples } = await supabase
            .from('samples')
            .select(`
                *,
                item:items (
                    *,
                    location:locations (*)
                )
            `)
        // We need to filter by project via the location->project link, but doing it in JS is easier for MVP
        // Actually, we can just fetch all samples where item.location.project_id = ... but that requires complex filtering
        // For MVP, let's fetch by item IDs from this project

        // Better approach: Get all location IDs -> Item IDs -> Samples
        const { data: locations } = await supabase.from('locations').select('id').eq('project_id', projectId)
        const locationIds = locations?.map(l => l.id) || []

        let projectSamples: any[] = []
        if (locationIds.length > 0) {
            const { data: items } = await supabase.from('items').select('id').in('location_id', locationIds)
            const itemIds = items?.map(i => i.id) || []

            if (itemIds.length > 0) {
                const { data: rawSamples } = await supabase
                    .from('samples')
                    .select(`
                        *,
                        item:items (
                            material_description,
                            location:locations (
                                name
                            )
                        )
                    `)
                    .in('item_id', itemIds)
                    .order('sample_id', { ascending: true })

                if (rawSamples) projectSamples = rawSamples
            }
        }

        setData({
            ...project,
            inspector,
            samples: projectSamples
        })
        setLoading(false)
    }

    if (loading) {
        return (
            <button disabled className="text-gray-400 flex items-center text-sm px-3 py-2 border rounded-md">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Wait...
            </button>
        )
    }

    if (!data) {
        return (
            <button
                onClick={handlePrepare}
                className="bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 px-3 py-2 rounded-md flex items-center shadow-sm text-sm font-medium transition-colors"
            >
                <ClipboardList className="w-4 h-4 mr-2" />
                COC Form
            </button>
        )
    }

    return (
        <PDFDownloadLink
            document={<ChainOfCustodyPDF data={data} />}
            fileName={`COC-${data.name}.pdf`}
            className="bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 px-3 py-2 rounded-md flex items-center shadow-sm text-sm font-medium transition-colors"
        >
            {({ loading }) => (loading ? 'Building...' : 'Download COC')}
        </PDFDownloadLink>
    )
}
