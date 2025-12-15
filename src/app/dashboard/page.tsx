'use client'

import { createClient } from '@/lib/supabase/client'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Database } from '@/types/database.types'

type ProjectWithStats = Project & {
    stats?: {
        rooms: number
        items: number
    }
}

import { ProjectCard } from '@/components/ui/ProjectCard'

export default function ProjectsPage() {
    const [projects, setProjects] = useState<ProjectWithStats[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        async function fetchProjects() {
            // 1. Fetch Projects
            const { data: projectsData, error } = await supabase
                .from('projects')
                .select('*')
                .order('created_at', { ascending: false })

            if (!projectsData) {
                setLoading(false)
                return
            }

            // 2. Fetch Stats using raw Supabase counts
            // Note: For MVP, we'll traverse. Production app would use RPC.
            const projectsWithStats = await Promise.all(projectsData.map(async (p) => {
                const { count: locationCount } = await supabase
                    .from('locations')
                    .select('*', { count: 'exact', head: true })
                    .eq('project_id', p.id)

                // For items, we need to join locations, which is tricky in one simple count query from 'items'
                // simpler: fetch all items for this project's locations?
                // actually, for MVP dashboard "quick view", maybe just showing Rooms is enough?
                // No, let's do it right. We can filter items by location.project_id if we have the join enabled
                // But simplified: Get all location IDs -> Count items in those IDs.

                // Optimized approach: 
                // We'll perform one big query for counts if possible, but loop is fine for < 50 projects.
                const { data: locs } = await supabase.from('locations').select('id').eq('project_id', p.id)
                let itemCount = 0
                if (locs && locs.length > 0) {
                    const { count } = await supabase
                        .from('items')
                        .select('*', { count: 'exact', head: true })
                        .in('location_id', locs.map(l => l.id))
                    itemCount = count || 0
                }

                return {
                    ...p,
                    stats: {
                        rooms: locationCount || 0,
                        items: itemCount
                    }
                }
            }))

            setProjects(projectsWithStats)
            setLoading(false)
        }

        fetchProjects()
    }, [])

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Active Projects</h1>
                    <p className="text-gray-500 mt-1">Manage inspections and generate reports.</p>
                </div>
                <Link href="/dashboard/project/new" className="bg-blue-600 text-white px-5 py-2.5 rounded-lg shadow-sm flex items-center hover:bg-blue-700 transition-all font-medium text-sm">
                    <Plus className="w-4 h-4 mr-2" />
                    New Project
                </Link>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse"></div>
                    ))}
                </div>
            ) : projects.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
                    <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Plus className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No projects yet</h3>
                    <p className="text-gray-500 mb-6 max-w-sm mx-auto">Get started by creating your first hazardous material inspection project.</p>
                    <Link href="/dashboard/project/new" className="text-blue-600 font-medium hover:underline">Create Project</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <ProjectCard key={project.id} project={project} stats={project.stats} />
                    ))}
                </div>
            )}
        </div>
    )
}
