'use client'

import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database.types'
import { useEffect, useState } from 'react'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Camera, Save, Loader2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import Image from 'next/image'

type Profile = Database['public']['Tables']['profiles']['Row']

export default function SettingsPage() {
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [profile, setProfile] = useState<Profile | null>(null)

    // Form States
    const [fullName, setFullName] = useState('')
    const [companyName, setCompanyName] = useState('')
    const [licenseNumber, setLicenseNumber] = useState('')
    const [logoUrl, setLogoUrl] = useState<string | null>(null)
    const [signatureUrl, setSignatureUrl] = useState<string | null>(null)

    useEffect(() => {
        async function fetchProfile() {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()

            if (data) {
                setProfile(data)
                setFullName(data.full_name || '')
                setCompanyName(data.company_name || '')
                setLicenseNumber(data.license_number || '')
                setLogoUrl(data.logo_url)
                setSignatureUrl(data.signature_url)
            }
            setLoading(false)
        }
        fetchProfile()
    }, [])

    async function handleUpload(file: File, type: 'logo' | 'signature') {
        const fileExt = file.name.split('.').pop()
        const fileName = `${uuidv4()}.${fileExt}`
        const filePath = `${type}s/${fileName}` // Organize in folders

        const { error: uploadError } = await supabase.storage
            .from('photos') // Reuse photos bucket for MVP
            .upload(filePath, file)

        if (uploadError) {
            console.error('Upload error', uploadError)
            return null
        }

        const { data: { publicUrl } } = supabase.storage
            .from('photos')
            .getPublicUrl(filePath)

        return publicUrl
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const updates = {
            id: user.id,
            full_name: fullName,
            company_name: companyName,
            license_number: licenseNumber,
            logo_url: logoUrl,
            signature_url: signatureUrl,
            updated_at: new Date().toISOString(),
        }

        const { error } = await supabase
            .from('profiles')
            .upsert(updates)

        if (error) {
            alert('Error saving profile!')
            console.error(error)
        } else {
            alert('Settings saved successfully!')
        }
        setSaving(false)
    }

    return (
        <div>
            <Breadcrumbs items={[
                { label: 'Dashboard', href: '/dashboard' },
                { label: 'Settings' }
            ]} />

            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Inspector Profile</h1>

                <div className="bg-white p-8 rounded-xl border shadow-sm">
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <form onSubmit={handleSave} className="space-y-6">

                            {/* Personal Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                                    <input
                                        type="text"
                                        value={licenseNumber}
                                        onChange={(e) => setLicenseNumber(e.target.value)}
                                        placeholder="e.g. CAS-9999"
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                <input
                                    type="text"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-4 py-2 border"
                                />
                            </div>

                            <hr className="border-gray-100" />

                            {/* Uploads */}
                            <div className="grid grid-cols-2 gap-8">
                                {/* Logo Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors relative">
                                        {logoUrl ? (
                                            <div className="relative h-24 w-full mb-2">
                                                <Image src={logoUrl} alt="Logo" fill className="object-contain" />
                                            </div>
                                        ) : (
                                            <div className="h-24 flex items-center justify-center text-gray-400">
                                                No Logo
                                            </div>
                                        )}
                                        <label className="cursor-pointer inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                                            <Camera className="w-4 h-4 mr-1" />
                                            Change
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0]
                                                    if (file) {
                                                        const url = await handleUpload(file, 'logo')
                                                        if (url) setLogoUrl(url)
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                </div>

                                {/* Signature Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Digital Signature</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors relative">
                                        {signatureUrl ? (
                                            <div className="relative h-24 w-full mb-2">
                                                <Image src={signatureUrl} alt="Signature" fill className="object-contain" />
                                            </div>
                                        ) : (
                                            <div className="h-24 flex items-center justify-center text-gray-400">
                                                No Signature
                                            </div>
                                        )}
                                        <label className="cursor-pointer inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                                            <Camera className="w-4 h-4 mr-1" />
                                            Change
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0]
                                                    if (file) {
                                                        const url = await handleUpload(file, 'signature')
                                                        if (url) setSignatureUrl(url)
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-blue-600 text-white px-8 py-2.5 rounded-lg hover:bg-blue-700 flex items-center font-semibold shadow-sm transition-colors disabled:opacity-50"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-2" />
                                            Save Profile
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
