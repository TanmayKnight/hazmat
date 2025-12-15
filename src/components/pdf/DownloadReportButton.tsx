'use client'

import { createClient } from '@/lib/supabase/client'
import { PDFDownloadLink } from '@react-pdf/renderer'
import { FileText, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SurveyReport } from '@/lib/pdf/SurveyReport'
import { Database } from '@/types/database.types'

type Project = Database['public']['Tables']['projects']['Row']
type Location = Database['public']['Tables']['locations']['Row']
type Item = Database['public']['Tables']['items']['Row']

export function DownloadReportButton({ projectId }: { projectId: string }) {
    // We store the full nested structure in state
    const [projectData, setProjectData] = useState<any>(null) // Using any temporarily to avoid strict type checks on complex join
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const handlePrepareData = async () => {
        setLoading(true)

        // 1. Fetch Project
        const { data: project } = await supabase.from('projects').select('*').eq('id', projectId).single()
        if (!project) {
            setLoading(false)
            return
        }

        // 2. Fetch Locations
        const { data: locations } = await supabase
            .from('locations')
            .select('*')
            .eq('project_id', projectId)
            .order('created_at', { ascending: true })

        if (!locations) {
            setLoading(false)
            return // Should probably show empty report
        }

        // 3. Fetch Items for these locations
        const locationIds = locations.map(l => l.id)
        let allItems: Item[] = []
        let allSamples: any[] = []

        if (locationIds.length > 0) {
            const { data: items } = await supabase
                .from('items')
                .select('*')
                .in('location_id', locationIds)
                .order('created_at', { ascending: true })
            if (items) {
                allItems = items
                const itemIds = items.map(i => i.id)
                if (itemIds.length > 0) {
                    const { data: samples } = await supabase
                        .from('samples')
                        .select('*')
                        .in('item_id', itemIds)
                    if (samples) allSamples = samples
                }
            }
        }

        // 3a. Fetch Inspector Profile
        const { data: { user } } = await supabase.auth.getUser()
        let inspectorProfile = null
        if (user) {
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()
            inspectorProfile = profile
        }

        // 4. Stitch Relations
        const projectWithDetails = {
            ...project,
            inspector: inspectorProfile,
            locations: locations.map(loc => ({
                ...loc,
                items: allItems
                    .filter(i => i.location_id === loc.id)
                    .map(item => ({
                        ...item,
                        samples: allSamples.filter(s => s.item_id === item.id)
                    }))
            }))
        }

        setProjectData(projectWithDetails)
        setLoading(false)
    }

    if (!projectData && !loading) {
        return (
            <button
                onClick={handlePrepareData}
                className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
            >
                <FileText className="w-4 h-4 mr-1" />
                Prepare Report
            </button>
        )
    }

    if (loading) {
        return (
            <button disabled className="text-gray-400 flex items-center text-sm">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Generating...
            </button>
        )
    }

    // Double check that SurveyReport export matches this usage
    return (
        <PDFDownloadLink
            document={<SurveyReport project={projectData} />}
            fileName={`Report-${projectData.name}.pdf`}
            className="text-green-600 hover:text-green-800 flex items-center text-sm font-medium"
        >
            {({ loading: pdfLoading }) => (pdfLoading ? 'Building PDF...' : 'Download PDF')}
        </PDFDownloadLink>
    )
}
