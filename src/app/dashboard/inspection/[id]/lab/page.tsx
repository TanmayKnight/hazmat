'use client'

import { ChevronRight, Upload } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function LabImportPage() {
    const params = useParams()
    const projectId = params.id as string

    return (
        <div>
            <div className="flex items-center text-sm text-gray-500 mb-6">
                <Link href={`/dashboard/inspection/${projectId}`} className="hover:text-gray-900">Locations</Link>
                <ChevronRight className="w-4 h-4 mx-2" />
                <span className="text-gray-900 font-medium">Lab Import</span>
            </div>

            <div className="max-w-xl mx-auto bg-white p-8 rounded-lg shadow text-center">
                <Upload className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                <h1 className="text-xl font-bold mb-2">Import Lab Results</h1>
                <p className="text-gray-500 mb-6">Upload your CSV file from the lab to auto-match results to samples.</p>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-10 hover:bg-gray-50 transition-colors cursor-pointer">
                    <p className="text-gray-600">Drag and drop your CSV file here, or click to browse</p>
                </div>

                <div className="mt-8 bg-yellow-50 border border-yellow-200 p-4 rounded-md text-left">
                    <h3 className="font-bold text-yellow-800 text-sm">MVP Note</h3>
                    <p className="text-yellow-700 text-sm mt-1">
                        This feature is currently in development. In the final version, this will parse the CSV and match "Sample ID" columns.
                    </p>
                </div>
            </div>
        </div>
    )
}
