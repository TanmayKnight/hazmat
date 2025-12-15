'use client'

import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database.types'
import { ChevronRight, Home, Plus, Camera } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { DownloadReportButton } from '@/components/pdf/DownloadReportButton'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Badge } from '@/components/ui/Badge'
import { DownloadCOCButton } from '@/components/pdf/DownloadCOCButton'
import { LabImportModal } from '@/components/lab/LabImportModal'
import { FileSpreadsheet } from 'lucide-react'

type Location = Database['public']['Tables']['locations']['Row']
type Project = Database['public']['Tables']['projects']['Row']

export default function InspectionPage() {
    const params = useParams()
    const projectId = params.id as string

    // State
    const [locations, setLocations] = useState<Location[]>([])
    const [project, setProject] = useState<Project | null>(null)
    const [loading, setLoading] = useState(true)

    // Actions State
    const [newLocationName, setNewLocationName] = useState('')
    const [isAddingRoom, setIsAddingRoom] = useState(false)
    const [isImportingLab, setIsImportingLab] = useState(false)
    const [uploadingPhoto, setUploadingPhoto] = useState(false)

    const supabase = createClient()

    useEffect(() => {
        async function fetchData() {
            // Fetch Project
            const { data: projectData } = await supabase.from('projects').select('*').eq('id', projectId).single()
            if (projectData) setProject(projectData)

            // Fetch Locations
            const { data: locationData } = await supabase
                .from('locations')
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: true })

            if (locationData) setLocations(locationData)
            setLoading(false)
        }

        fetchData()
    }, [projectId])

    async function handleAddLocation(e: React.FormEvent) {
        e.preventDefault()
        if (!newLocationName) return

        const { error } = await supabase.from('locations').insert({
            name: newLocationName,
            project_id: projectId
        })

        if (!error) {
            setNewLocationName('')
            setIsAddingRoom(false)
            // Refresh locations
            const { data } = await supabase
                .from('locations')
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: true })
            if (data) setLocations(data)
        }
    }

    async function handleCoverPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files || !e.target.files[0]) return
        setUploadingPhoto(true)

        const file = e.target.files[0]
        const fileExt = file.name.split('.').pop()
        const fileName = `${uuidv4()}.${fileExt}`
        const filePath = `covers/${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('photos')
            .upload(filePath, file)

        if (uploadError) {
            console.error('Error uploading cover', uploadError)
            setUploadingPhoto(false)
            return
        }

        const { data: { publicUrl } } = supabase.storage
            .from('photos')
            .getPublicUrl(filePath)

        const { error: updateError } = await supabase
            .from('projects')
            .update({ cover_image_url: publicUrl })
            .eq('id', projectId)

        if (!updateError) {
            setProject(prev => prev ? { ...prev, cover_image_url: publicUrl } : null)
        }
        setUploadingPhoto(false)
    }

    return (
        <div>
            <Breadcrumbs items={[
                { label: 'Projects', href: '/dashboard' },
                { label: 'Inspection Details' }
            ]} />

            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{project?.name || 'Inspection'}</h1>
                    <p className="text-gray-500">{project?.address || 'Manage locations and items.'}</p>

                    {/* Cover Photo Button */}
                    <div className="mt-4">
                        <label className="cursor-pointer inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                            <Camera className="w-4 h-4 mr-2" />
                            {uploadingPhoto ? 'Uploading...' : 'Set Cover Photo'}
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleCoverPhotoUpload}
                            />
                        </label>
                        {project?.cover_image_url && (
                            <span className="text-green-600 text-xs ml-3 font-medium flex items-center inline-block">
                                ✓ Photo Set
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                    <div className="flex gap-3">
                        <DownloadReportButton projectId={projectId} />
                        <DownloadCOCButton projectId={projectId} />

                        <button
                            onClick={() => setIsImportingLab(true)}
                            className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-md flex items-center text-sm hover:bg-gray-50 shadow-sm transition-colors"
                        >
                            <FileSpreadsheet className="w-4 h-4 mr-2" />
                            Import Lab CSV
                        </button>
                        <button
                            onClick={() => setIsAddingRoom(!isAddingRoom)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center text-sm hover:bg-blue-700 shadow-sm transition-colors"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            {isAddingRoom ? 'Cancel' : 'Add Room'}
                        </button>
                    </div>
                </div>
            </div>

            {isImportingLab && (
                <LabImportModal
                    projectId={projectId}
                    onClose={() => setIsImportingLab(false)}
                />
            )}

            {isAddingRoom && (
                <div className="bg-gray-50 p-6 rounded-xl border mb-6 animate-in fade-in slide-in-from-top-2">
                    <h3 className="text-sm font-medium text-gray-900 mb-3 block">New Location Name</h3>
                    <form onSubmit={handleAddLocation} className="flex gap-3">
                        <input
                            type="text"
                            value={newLocationName}
                            onChange={(e) => setNewLocationName(e.target.value)}
                            placeholder="e.g. Boiler Room, Kitchen, Exterior South Wall"
                            className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-2 border"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 text-sm font-medium shadow-sm transition-colors"
                        >
                            Save Location
                        </button>
                    </form>
                </div>
            )}

            <div className="space-y-3">
                {locations.map((location) => (
                    <Link
                        key={location.id}
                        href={`/dashboard/inspection/${projectId}/location/${location.id}`}
                        className="group bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
                    >
                        <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mr-4 group-hover:bg-blue-100 transition-colors">
                                <Home className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900">{location.name}</h4>
                                <p className="text-xs text-gray-500">Click to add items</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 transition-colors" />
                    </Link>
                ))}

                {locations.length === 0 && !isAddingRoom && (
                    <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <Home className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-gray-900 font-medium mb-1">No rooms added yet</h3>
                        <p className="text-gray-500 text-sm mb-4">Start by adding the first room to inspect.</p>
                        <button onClick={() => setIsAddingRoom(true)} className="text-blue-600 font-medium hover:underline">
                            Add Location
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
