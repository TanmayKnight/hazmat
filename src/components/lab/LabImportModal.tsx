
import { useState } from 'react'
import Papa from 'papaparse'
import { Upload, X, Check, AlertCircle, FileSpreadsheet } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database.types'

type SampleUpdate = {
    sample_id: string
    result: string
}

export function LabImportModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
    const [matches, setMatches] = useState<SampleUpdate[]>([])
    const [errors, setErrors] = useState<string[]>([])
    const [uploading, setUploading] = useState(false)
    const [step, setStep] = useState<'upload' | 'preview' | 'done'>('upload')
    const supabase = createClient()

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const parsedData = results.data as any[]
                // Simple heuristic: look for "Sample ID" and "Result" columns (case insensitive, loose match)
                // Normalize keys to lowercase for easier matching
                const normalized = parsedData.map(row => {
                    const newRow: any = {}
                    Object.keys(row).forEach(key => {
                        newRow[key.toLowerCase().trim()] = row[key]
                    })
                    return newRow
                })

                const extractedUpdates: SampleUpdate[] = []
                const parseErrors: string[] = []

                normalized.forEach((row, idx) => {
                    // Try to find Sample ID
                    const sampleId = row['sample id'] || row['sample_id'] || row['id'] || row['client sample id']
                    // Try to find Result - looking for "result", "asbestos content", "lab result"
                    const result = row['result'] || row['lab result'] || row['asbestos types'] || row['analysis result']

                    if (sampleId && result) {
                        extractedUpdates.push({ sample_id: sampleId, result })
                    } else {
                        // Only log error if row isn't totally empty/just metadata
                        if (Object.keys(row).length > 2) {
                            parseErrors.push(`Row ${idx + 2}: Could not find 'Sample ID' or 'Result' column.`)
                        }
                    }
                })

                if (extractedUpdates.length > 0) {
                    setMatches(extractedUpdates)
                    setStep('preview')
                } else {
                    setErrors(['No valid data found. Ensure CSV has "Sample ID" and "Result" columns.'])
                }
            }
        })
    }

    const handleImport = async () => {
        setUploading(true)

        // We need to fetch all sample records for this project first to verify match
        // Or we can just upsert. But wait, we need 'item_id' to be safe?
        // Actually, we can update based on 'sample_id' but sample_id might not be unique globally. 
        // It SHOULD be unique per project ideally, but strictly it's not enforced.
        // Best approach:
        // 1. Get all Items for this project -> Get their Samples
        // 2. Match in memory
        // 3. Update

        // Fetch all locations -> items -> samples for this project
        const { data: locations } = await supabase
            .from('locations')
            .select('id, items(id, samples(id, sample_id))')
            .eq('project_id', projectId)

        if (!locations) {
            setErrors(['Failed to fetch project data.'])
            setUploading(false)
            return
        }

        const projectSamples = locations.flatMap(l =>
            l.items.flatMap(i => i.samples)
        )

        let updateCount = 0

        // Perform updates
        for (const update of matches) {
            // Find matching db record
            const dbSample = projectSamples.find(s => s.sample_id === update.sample_id)

            if (dbSample) {
                const { error } = await supabase
                    .from('samples')
                    .update({ result: update.result })
                    .eq('id', dbSample.id)

                if (!error) updateCount++
            }
        }

        setUploading(false)
        setStep('done')
        // Ideally trigger a refresh in parent, but for now we just show done
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 m-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center">
                        <FileSpreadsheet className="w-5 h-5 mr-2 text-green-600" />
                        Import Lab Results
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {step === 'upload' && (
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                accept=".csv"
                                onChange={handleFileUpload}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            />
                            <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                            <p className="text-sm font-medium text-gray-900">Click to upload CSV</p>
                            <p className="text-xs text-gray-500 mt-1">Supported columns: Sample ID, Result</p>
                        </div>
                        {errors.length > 0 && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm flex items-start">
                                <AlertCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                                <div>
                                    {errors.map((e, i) => <div key={i}>{e}</div>)}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {step === 'preview' && (
                    <div>
                        <div className="mb-4 bg-blue-50 text-blue-800 p-3 rounded-md text-sm">
                            Found <strong>{matches.length}</strong> matches ready to import.
                        </div>
                        <div className="max-h-60 overflow-y-auto border rounded-md mb-6">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-100 text-gray-600 font-medium sticky top-0">
                                    <tr>
                                        <th className="p-2 border-b">Sample ID</th>
                                        <th className="p-2 border-b">Result</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {matches.map((m, i) => (
                                        <tr key={i} className="border-b last:border-0 hover:bg-gray-50">
                                            <td className="p-2 font-medium">{m.sample_id}</td>
                                            <td className="p-2 text-gray-600 text-xs truncate max-w-[200px]">{m.result}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-900 text-sm">Cancel</button>
                            <button
                                onClick={handleImport}
                                disabled={uploading}
                                className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 text-sm flex items-center"
                            >
                                {uploading ? 'Importing...' : 'Confirm Import'}
                            </button>
                        </div>
                    </div>
                )}

                {step === 'done' && (
                    <div className="text-center py-8">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in spin-in-12">
                            <Check className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Import Complete</h3>
                        <p className="text-gray-500 text-sm mb-6">Your lab results have been updated successfully.</p>
                        <button onClick={onClose} className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 text-sm">
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
