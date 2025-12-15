'use client'

import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database.types'
import { v4 as uuidv4 } from 'uuid'
import { Camera, Plus, Settings2, Beaker } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Badge } from '@/components/ui/Badge'
import Image from 'next/image'

type Item = Database['public']['Tables']['items']['Row']

export default function LocationItemsPage() {
    const params = useParams()
    const projectId = params.id as string
    const locationId = params.locationId as string

    const [items, setItems] = useState<Item[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    // For adding new item
    const [newItemName, setNewItemName] = useState('')
    const [newSampleId, setNewSampleId] = useState('')
    const [itemPhoto, setItemPhoto] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        async function fetchItems() {
            const { data } = await supabase
                .from('items')
                .select('*')
                .eq('location_id', locationId)
                .order('created_at', { ascending: true })

            if (data) setItems(data)
            setLoading(false)
        }

        fetchItems()
    }, [locationId])

    async function handleAddItem(e: React.FormEvent) {
        e.preventDefault()
        if (!newItemName) return

        let photoUrl = null

        if (itemPhoto) {
            setUploading(true)
            const fileExt = itemPhoto.name.split('.').pop()
            const fileName = `${uuidv4()}.${fileExt}`
            const filePath = `${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('photos')
                .upload(filePath, itemPhoto)

            if (uploadError) {
                console.error('Error uploading photo', uploadError)
                setUploading(false)
                return
            }

            const { data: { publicUrl } } = supabase.storage
                .from('photos')
                .getPublicUrl(filePath)

            photoUrl = publicUrl
            setUploading(false)
        }

        // 1. Insert Item
        const { data: itemData, error: itemError } = await supabase.from('items').insert({
            material_description: newItemName,
            location_id: locationId,
            photo_url: photoUrl
        }).select().single()

        if (itemError || !itemData) {
            console.error('Error creating item', itemError)
            return
        }

        // 2. Insert Sample if provided
        if (newSampleId) {
            const { error: sampleError } = await supabase.from('samples').insert({
                item_id: itemData.id,
                sample_id: newSampleId
            })
            if (sampleError) console.error('Error linking sample', sampleError)
        }

        // Reset and Refresh
        setNewItemName('')
        setNewSampleId('')
        setItemPhoto(null)

        const { data } = await supabase
            .from('items')
            .select('*')
            .eq('location_id', locationId)
            .order('created_at', { ascending: true })

        if (data) setItems(data)
    }

    return (
        <div>
            <Breadcrumbs items={[
                { label: 'Projects', href: '/dashboard' },
                { label: 'Inspection', href: `/dashboard/inspection/${projectId}` },
                { label: 'Room Items' }
            ]} />

            <div className="bg-white p-6 rounded-xl border shadow-sm mb-8">
                <h2 className="text-lg font-bold mb-4 text-gray-900">Add Suspect Material</h2>
                <form onSubmit={handleAddItem} className="flex gap-4">
                    <div className="flex-1 space-y-3">
                        {/* Name Input */}
                        <div>
                            <input
                                type="text"
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                                placeholder="Material Description (e.g. 9x9 Floor Tile)"
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                                autoFocus
                            />
                        </div>

                        <div className="flex gap-4">
                            {/* Sample ID Input */}
                            <div className="w-48">
                                <input
                                    type="text"
                                    value={newSampleId}
                                    onChange={(e) => setNewSampleId(e.target.value)}
                                    placeholder="Sample ID (Optional)"
                                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border text-sm"
                                />
                            </div>

                            {/* Photo Input - Styled as Button */}
                            <div className="flex items-center">
                                <label className={`cursor-pointer flex items-center gap-2 px-3 py-2 rounded-md border text-sm font-medium transition-colors ${itemPhoto ? 'bg-green-50 text-green-700 border-green-200' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                                    <Camera className="w-4 h-4" />
                                    {itemPhoto ? 'Photo Selected' : 'Add Photo'}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => setItemPhoto(e.target.files?.[0] || null)}
                                    />
                                </label>
                                {itemPhoto && (
                                    <button
                                        type="button"
                                        onClick={() => setItemPhoto(null)}
                                        className="ml-2 text-xs text-red-500 hover:underline"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={uploading}
                        className="bg-blue-600 text-white px-6 py-2 h-auto rounded-md hover:bg-blue-700 flex items-center shadow-sm font-medium text-sm transition-colors disabled:opacity-50"
                    >
                        {uploading ? 'Uploading...' : (
                            <>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Item
                            </>
                        )}
                    </button>
                </form>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventory ({items.length})</h3>

            <div className="space-y-3">
                {items.map((item) => (
                    <div key={item.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center group hover:border-blue-300 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 overflow-hidden relative">
                                {item.photo_url ? (
                                    <Image src={item.photo_url} alt={item.material_description} fill className="object-cover" />
                                ) : (
                                    <Settings2 className="w-5 h-5" />
                                )}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{item.material_description}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-sm text-gray-500">Condition:</span>
                                    <Badge variant={item.condition === 'Poor' ? 'danger' : 'neutral'}>
                                        {item.condition || 'Not Assessed'}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Future: Add 'Edit' button here */}
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-md text-xs font-medium border border-yellow-100">
                                <Beaker className="w-3 h-3" />
                                Sample Pending
                            </div>
                        </div>
                    </div>
                ))}

                {items.length === 0 && (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
                        <p className="text-gray-500">No items added to this room yet.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
