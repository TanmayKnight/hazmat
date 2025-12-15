import { createProject } from '../actions'

export default function NewProjectPage() {
    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow">
            <h1 className="text-2xl font-bold mb-6">Create New Project</h1>
            <form action={createProject} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Project Name</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g. Renovation - City Hall"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <input
                        name="address"
                        type="text"
                        placeholder="e.g. 123 Main St, New York, NY"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    />
                </div>
                <div className="flex justify-end gap-4">
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                        Create Project
                    </button>
                </div>
            </form>
        </div>
    )
}
